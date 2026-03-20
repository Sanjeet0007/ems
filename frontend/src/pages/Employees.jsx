import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { employeeService } from '../services/api';
import EmployeeModal from '../components/EmployeeModal';
import Toast from '../components/Toast';

const Employees = () => {
  const { user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ count: 0, next: null, previous: null });
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ department: '', role: '' });
  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [deleteEmployee, setDeleteEmployee] = useState(null);
  const [toast, setToast] = useState(null);
  const [page, setPage] = useState(1);

  const departments = [
    { value: 'engineering', label: 'Engineering' },
    { value: 'marketing', label: 'Marketing' },
    { value: 'sales', label: 'Sales' },
    { value: 'hr', label: 'Human Resources' },
    { value: 'finance', label: 'Finance' },
    { value: 'operations', label: 'Operations' },
    { value: 'design', label: 'Design' },
    { value: 'support', label: 'Customer Support' },
    { value: 'management', label: 'Management' },
  ];

  const roles = [
    { value: 'junior', label: 'Junior' },
    { value: 'senior', label: 'Senior' },
    { value: 'lead', label: 'Team Lead' },
    { value: 'manager', label: 'Manager' },
    { value: 'director', label: 'Director' },
    { value: 'executive', label: 'Executive' },
  ];

  useEffect(() => {
    loadEmployees();
  }, [page, search, filters]);

  const loadEmployees = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        search: search || undefined,
        department: filters.department || undefined,
        role: filters.role || undefined,
      };
      
      const response = await employeeService.getAll(params);
      setEmployees(response.data?.results || response.data || []);
      setPagination({
        count: response.data?.count || 0,
        next: response.data?.next,
        previous: response.data?.previous,
      });
    } catch (error) {
      console.error('Failed to load employees:', error);
      showToast('Failed to load employees', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPage(1);
  };

  const handleAddEmployee = () => {
    setEditingEmployee(null);
    setShowModal(true);
  };

  const handleEditEmployee = (employee) => {
    setEditingEmployee(employee);
    setShowModal(true);
  };

  const handleDeleteClick = (employee) => {
    setDeleteEmployee(employee);
  };

  const confirmDelete = async () => {
    if (!deleteEmployee) return;
    
    try {
      await employeeService.delete(deleteEmployee.id);
      showToast('Employee deleted successfully', 'success');
      loadEmployees();
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to delete employee', 'error');
    } finally {
      setDeleteEmployee(null);
    }
  };

  const handleSaveEmployee = async (formData) => {
    try {
      if (editingEmployee) {
        await employeeService.update(editingEmployee.id, formData);
        showToast('Employee updated successfully', 'success');
      } else {
        await employeeService.create(formData);
        showToast('Employee created successfully', 'success');
      }
      setShowModal(false);
      loadEmployees();
    } catch (error) {
      const errorMsg = error.response?.data?.errors 
        ? Object.values(error.response.data.errors).flat().join(', ')
        : error.response?.data?.message || 'Failed to save employee';
      showToast(errorMsg, 'error');
      throw error;
    }
  };

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const canManageEmployees = user?.role === 'admin';

  return (
    <>
      <header className="header">
        <h2>Employees</h2>
        {canManageEmployees && (
          <div className="header-actions">
            <button className="btn btn-primary" onClick={handleAddEmployee}>
              <i className="fas fa-plus"></i>
              Add Employee
            </button>
          </div>
        )}
      </header>

      <div className="page-content">
        {/* Search and Filters */}
        <div className="search-filter">
          <div className="search-box">
            <i className="fas fa-search"></i>
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={handleSearch}
            />
          </div>
          
          {canManageEmployees && (
            <div className="filter-group">
              <select name="department" value={filters.department} onChange={handleFilterChange}>
                <option value="">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept.value} value={dept.value}>{dept.label}</option>
                ))}
              </select>
              
              <select name="role" value={filters.role} onChange={handleFilterChange}>
                <option value="">All Roles</option>
                {roles.map((role) => (
                  <option key={role.value} value={role.value}>{role.label}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Employees Table */}
        <div className="card">
          <div className="card-body">
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner" style={{ borderTopColor: '#4f46e5', margin: '0 auto' }}></div>
                <p className="mt-2">Loading employees...</p>
              </div>
            ) : employees.length === 0 ? (
              <div className="empty-state">
                <i className="fas fa-user-tie"></i>
                <h3>No employees found</h3>
                <p>
                  {search || filters.department || filters.role
                    ? 'Try adjusting your search or filters'
                    : canManageEmployees
                    ? 'Get started by adding your first employee'
                    : 'No employee records available'}
                </p>
                {canManageEmployees && !search && !filters.department && !filters.role && (
                  <button className="btn btn-primary mt-3" onClick={handleAddEmployee}>
                    <i className="fas fa-plus"></i>
                    Add Employee
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="table-container">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Employee</th>
                        <th>Contact</th>
                        <th>Department</th>
                        <th>Role</th>
                        <th>Salary</th>
                        <th>Status</th>
                        {canManageEmployees && <th>Actions</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {employees.map((emp) => (
                        <tr key={emp.id}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              <div 
                                style={{
                                  width: '40px',
                                  height: '40px',
                                  borderRadius: '50%',
                                  background: '#4f46e5',
                                  color: 'white',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontWeight: 600,
                                }}
                              >
                                {emp.name?.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div style={{ fontWeight: 500 }}>{emp.name}</div>
                                <small style={{ color: '#6b7280' }}>ID: {emp.id}</small>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div style={{ fontSize: '0.9rem' }}>{emp.email}</div>
                          </td>
                          <td>
                            <span className="badge badge-primary">{emp.department}</span>
                          </td>
                          <td>
                            <span className="badge badge-success">{emp.role}</span>
                          </td>
                          <td>
                            {emp.salary ? `$${Number(emp.salary).toLocaleString()}` : '-'}
                          </td>
                          <td>
                            <span className={`badge ${emp.is_active ? 'badge-success' : 'badge-danger'}`}>
                              {emp.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          {canManageEmployees && (
                            <td>
                              <div className="action-buttons">
                                <button 
                                  className="btn-icon view" 
                                  title="View"
                                  onClick={() => handleEditEmployee({ ...emp, viewOnly: true })}
                                >
                                  <i className="fas fa-eye"></i>
                                </button>
                                <button 
                                  className="btn-icon edit" 
                                  title="Edit"
                                  onClick={() => handleEditEmployee(emp)}
                                >
                                  <i className="fas fa-edit"></i>
                                </button>
                                <button 
                                  className="btn-icon delete" 
                                  title="Delete"
                                  onClick={() => handleDeleteClick(emp)}
                                >
                                  <i className="fas fa-trash"></i>
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {pagination.count > 10 && (
                  <div className="pagination">
                    <button 
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={!pagination.previous}
                    >
                      <i className="fas fa-chevron-left"></i>
                    </button>
                    <span>Page {page}</span>
                    <button 
                      onClick={() => setPage(p => p + 1)}
                      disabled={!pagination.next}
                    >
                      <i className="fas fa-chevron-right"></i>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Employee Modal */}
      {showModal && (
        <EmployeeModal
          employee={editingEmployee}
          onClose={() => setShowModal(false)}
          onSave={handleSaveEmployee}
          departments={departments}
          roles={roles}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteEmployee && (
        <div className="modal-overlay" onClick={() => setDeleteEmployee(null)}>
          <div className="modal" style={{ maxWidth: '400px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Confirm Delete</h3>
              <button className="modal-close" onClick={() => setDeleteEmployee(null)}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to delete <strong>{deleteEmployee.name}</strong>?</p>
              <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>This action cannot be undone.</p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setDeleteEmployee(null)}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={confirmDelete}>
                <i className="fas fa-trash"></i>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </>
  );
};

export default Employees;
