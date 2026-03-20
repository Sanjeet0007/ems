import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { leaveService } from '../services/api';
import Toast from '../components/Toast';

const Leave = () => {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [toast, setToast] = useState(null);
  const [formData, setFormData] = useState({
    leave_type: 'sick',
    start_date: '',
    end_date: '',
    reason: ''
  });
  const [approvalRemarks, setApprovalRemarks] = useState('');
  const isManagement = user?.role === 'admin' || user?.role === 'hr';

  useEffect(() => {
    loadLeaves();
  }, []);

  const loadLeaves = async () => {
    setLoading(true);
    try {
      const response = await leaveService.getAll();
      setLeaves(response.data?.results || response.data || []);
    } catch (error) {
      showToast('Failed to load leave requests', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await leaveService.create(formData);
      showToast('Leave request submitted successfully!', 'success');
      setShowModal(false);
      setFormData({ leave_type: 'sick', start_date: '', end_date: '', reason: '' });
      loadLeaves();
    } catch (error) {
      const errMsg = error.response?.data?.errors 
        ? Object.values(error.response.data.errors).flat().join(', ')
        : error.response?.data?.message || 'Failed to submit leave request';
      showToast(errMsg, 'error');
    }
  };

  const handleApprove = async () => {
    try {
      await leaveService.approve(selectedLeave.id, approvalRemarks);
      showToast('Leave request approved!', 'success');
      setShowApprovalModal(false);
      setSelectedLeave(null);
      setApprovalRemarks('');
      loadLeaves();
    } catch (error) {
      showToast('Failed to approve leave request', 'error');
    }
  };

  const handleReject = async () => {
    try {
      await leaveService.reject(selectedLeave.id, approvalRemarks);
      showToast('Leave request rejected', 'success');
      setShowApprovalModal(false);
      setSelectedLeave(null);
      setApprovalRemarks('');
      loadLeaves();
    } catch (error) {
      showToast('Failed to reject leave request', 'error');
    }
  };

  const openApprovalModal = (leave) => {
    setSelectedLeave(leave);
    setShowApprovalModal(true);
  };

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const leaveTypes = [
    { value: 'sick', label: 'Sick Leave' },
    { value: 'casual', label: 'Casual Leave' },
    { value: 'earned', label: 'Earned Leave' },
    { value: 'maternity', label: 'Maternity Leave' },
    { value: 'paternity', label: 'Paternity Leave' },
    { value: 'unpaid', label: 'Unpaid Leave' },
    { value: 'other', label: 'Other' }
  ];

  const getStatusBadge = (status) => {
    const colors = {
      pending: 'badge-warning',
      approved: 'badge-success',
      rejected: 'badge-danger',
      cancelled: 'badge-secondary'
    };
    return `badge ${colors[status] || 'badge-primary'}`;
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <>
      <header className="header">
        <h2>Leave Management</h2>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <i className="fas fa-plus"></i>
            Apply for Leave
          </button>
        </div>
      </header>

      <div className="page-content">
        {/* Stats Cards */}
        <div className="stats-grid mb-4">
          <div className="stat-card">
            <div className="stat-icon blue">
              <i className="fas fa-calendar-check"></i>
            </div>
            <div className="stat-info">
              <h4>{leaves.filter(l => l.status === 'approved').length}</h4>
              <p>Approved Leaves</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon orange">
              <i className="fas fa-clock"></i>
            </div>
            <div className="stat-info">
              <h4>{leaves.filter(l => l.status === 'pending').length}</h4>
              <p>Pending Requests</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">
              <i className="fas fa-check-circle"></i>
            </div>
            <div className="stat-info">
              <h4>{leaves.filter(l => l.status === 'rejected').length}</h4>
              <p>Rejected</p>
            </div>
          </div>
        </div>

        {/* Leave Requests Table */}
        <div className="card">
          <div className="card-header">
            <h3>Leave Requests</h3>
          </div>
          <div className="card-body">
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner" style={{ borderTopColor: '#4f46e5' }}></div>
              </div>
            ) : leaves.length === 0 ? (
              <div className="empty-state">
                <i className="fas fa-calendar-alt"></i>
                <h3>No leave requests</h3>
                <p>Apply for leave to see your requests here</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      {isManagement && <th>Employee</th>}
                      <th>Leave Type</th>
                      <th>Duration</th>
                      <th>Days</th>
                      <th>Reason</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaves.map((leave) => (
                      <tr key={leave.id}>
                        {isManagement && (
                          <td>
                            <div style={{ fontWeight: 500 }}>{leave.employee_name}</div>
                            <small style={{ color: '#6b7280' }}>{leave.employee_email}</small>
                          </td>
                        )}
                        <td>
                          <span className="badge badge-primary">
                            {leave.leave_type_display}
                          </span>
                        </td>
                        <td>
                          <div>{formatDate(leave.start_date)}</div>
                          <small style={{ color: '#6b7280' }}>to {formatDate(leave.end_date)}</small>
                        </td>
                        <td>{leave.number_of_days} day(s)</td>
                        <td style={{ maxWidth: '200px' }}>
                          <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {leave.reason}
                          </div>
                        </td>
                        <td>
                          <span className={getStatusBadge(leave.status)}>
                            {leave.status}
                          </span>
                        </td>
                        <td>
                          {isManagement && leave.status === 'pending' ? (
                            <div className="action-buttons">
                              <button 
                                className="btn-icon view" 
                                title="Approve"
                                onClick={() => openApprovalModal(leave)}
                              >
                                <i className="fas fa-check"></i>
                              </button>
                              <button 
                                className="btn-icon delete" 
                                title="Reject"
                                onClick={() => openApprovalModal(leave)}
                              >
                                <i className="fas fa-times"></i>
                              </button>
                            </div>
                          ) : (
                            <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Apply Leave Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Apply for Leave</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Leave Type</label>
                  <select 
                    className="form-select"
                    value={formData.leave_type}
                    onChange={(e) => setFormData({ ...formData, leave_type: e.target.value })}
                    required
                  >
                    {leaveTypes.map((type) => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Start Date</label>
                    <input 
                      type="date" 
                      className="form-control"
                      value={formData.start_date}
                      onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                      min={new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">End Date</label>
                    <input 
                      type="date" 
                      className="form-control"
                      value={formData.end_date}
                      onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                      min={formData.start_date || new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Reason</label>
                  <textarea 
                    className="form-control"
                    rows="4"
                    placeholder="Enter reason for leave..."
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Approval Modal */}
      {showApprovalModal && selectedLeave && (
        <div className="modal-overlay" onClick={() => setShowApprovalModal(false)}>
          <div className="modal" style={{ maxWidth: '450px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Review Leave Request</h3>
              <button className="modal-close" onClick={() => setShowApprovalModal(false)}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="modal-body">
              <div style={{ marginBottom: '1rem' }}>
                <strong>Employee:</strong> {selectedLeave.employee_name}
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <strong>Type:</strong> {selectedLeave.leave_type_display}
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <strong>Duration:</strong> {formatDate(selectedLeave.start_date)} - {formatDate(selectedLeave.end_date)}
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <strong>Reason:</strong> {selectedLeave.reason}
              </div>
              <div className="form-group">
                <label className="form-label">Remarks (Optional)</label>
                <textarea 
                  className="form-control"
                  rows="3"
                  placeholder="Add remarks..."
                  value={approvalRemarks}
                  onChange={(e) => setApprovalRemarks(e.target.value)}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowApprovalModal(false)}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={handleReject}>
                <i className="fas fa-times"></i> Reject
              </button>
              <button className="btn btn-success" onClick={handleApprove}>
                <i className="fas fa-check"></i> Approve
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </>
  );
};

export default Leave;
