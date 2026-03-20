import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const EmployeeModal = ({ employee, onClose, onSave, departments, roles }) => {
  const { user } = useAuth();
  const isViewOnly = employee?.viewOnly;
  const isEditing = !!employee && !isViewOnly;

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    department: 'engineering',
    role: 'junior',
    salary: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (employee && !isViewOnly) {
      setFormData({
        name: employee.name || '',
        email: employee.email || '',
        phone: employee.phone || '',
        department: employee.department || 'engineering',
        role: employee.role || 'junior',
        salary: employee.salary || '',
      });
    } else if (isViewOnly) {
      setFormData({
        name: employee.name || '',
        email: employee.email || '',
        phone: employee.phone || '',
        department: employee.department || 'engineering',
        role: employee.role || 'junior',
        salary: employee.salary || '',
      });
    }
  }, [employee]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validate = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone is required';
    }
    
    if (formData.salary && isNaN(formData.salary)) {
      newErrors.salary = 'Salary must be a number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (isViewOnly) {
      onClose();
      return;
    }
    
    if (!validate()) return;
    
    setLoading(true);
    try {
      const data = {
        ...formData,
        salary: formData.salary ? parseFloat(formData.salary) : null,
      };
      await onSave(data);
    } catch (error) {
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) => `form-control ${errors[field] ? 'is-invalid' : ''}`;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>
            {isViewOnly ? 'Employee Details' : isEditing ? 'Edit Employee' : 'Add New Employee'}
          </h3>
          <button className="modal-close" onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                name="name"
                className={inputClass('name')}
                placeholder="Enter full name"
                value={formData.name}
                onChange={handleChange}
                disabled={isViewOnly}
              />
              {errors.name && (
                <small style={{ color: '#ef4444' }}>{errors.name}</small>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input
                type="email"
                name="email"
                className={inputClass('email')}
                placeholder="email@example.com"
                value={formData.email}
                onChange={handleChange}
                disabled={isViewOnly || isEditing}
              />
              {errors.email && (
                <small style={{ color: '#ef4444' }}>{errors.email}</small>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number *</label>
              <input
                type="tel"
                name="phone"
                className={inputClass('phone')}
                placeholder="+1 234 567 8900"
                value={formData.phone}
                onChange={handleChange}
                disabled={isViewOnly}
              />
              {errors.phone && (
                <small style={{ color: '#ef4444' }}>{errors.phone}</small>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Department</label>
                <select
                  name="department"
                  className="form-select"
                  value={formData.department}
                  onChange={handleChange}
                  disabled={isViewOnly}
                >
                  {departments.map((dept) => (
                    <option key={dept.value} value={dept.value}>{dept.label}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Role</label>
                <select
                  name="role"
                  className="form-select"
                  value={formData.role}
                  onChange={handleChange}
                  disabled={isViewOnly}
                >
                  {roles.map((role) => (
                    <option key={role.value} value={role.value}>{role.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Salary</label>
              <input
                type="number"
                name="salary"
                className={inputClass('salary')}
                placeholder="Enter annual salary"
                value={formData.salary}
                onChange={handleChange}
                disabled={isViewOnly}
                min="0"
                step="0.01"
              />
              {errors.salary && (
                <small style={{ color: '#ef4444' }}>{errors.salary}</small>
              )}
            </div>

            {isEditing && employee?.is_active !== undefined && user?.role === 'admin' && (
              <div className="form-group">
                <label className="form-label">Status</label>
                <select
                  name="is_active"
                  className="form-select"
                  value={employee.is_active}
                  onChange={(e) => {
                    const value = e.target.value === 'true';
                    employee.is_active = value;
                    setFormData({ ...formData });
                  }}
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              {isViewOnly ? 'Close' : 'Cancel'}
            </button>
            {!isViewOnly && (
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <span className="spinner"></span> : (isEditing ? 'Update' : 'Create')}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeeModal;
