import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { attendanceService } from '../services/api';
import Toast from '../components/Toast';

const Attendance = () => {
  const { user } = useAuth();
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [summary, setSummary] = useState(null);
  const [toast, setToast] = useState(null);
  const isManagement = user?.role === 'admin' || user?.role === 'hr';

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [today, historyRes] = await Promise.all([
        attendanceService.getToday(),
        attendanceService.getAll({ ordering: '-date' })
      ]);
      
      setTodayAttendance(today.data);
      setHistory(historyRes.data?.results || historyRes.data || []);
      
      if (isManagement) {
        const summaryRes = await attendanceService.getSummary();
        setSummary(summaryRes.data);
      }
    } catch (error) {
      showToast('Failed to load attendance data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    setActionLoading(true);
    try {
      const response = await attendanceService.checkIn({});
      showToast(response.message || 'Check-in successful!', 'success');
      loadData();
    } catch (error) {
      showToast(error.response?.data?.message || 'Check-in failed', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setActionLoading(true);
    try {
      const response = await attendanceService.checkOut({});
      showToast(response.message || 'Check-out successful!', 'success');
      loadData();
    } catch (error) {
      showToast(error.response?.data?.message || 'Check-out failed', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const formatTime = (time) => {
    if (!time) return '-';
    return time;
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusBadge = (status) => {
    const colors = {
      present: 'badge-success',
      late: 'badge-warning',
      absent: 'badge-danger',
      'half_day': 'badge-primary'
    };
    return `badge ${colors[status] || 'badge-primary'}`;
  };

  if (loading) {
    return (
      <div className="page-content">
        <div className="text-center">
          <div className="spinner" style={{ borderTopColor: '#4f46e5' }}></div>
          <p className="mt-2">Loading attendance...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <header className="header">
        <h2>Attendance</h2>
        <div className="header-actions">
          <span style={{ color: '#6b7280' }}>
            {new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </span>
        </div>
      </header>

      <div className="page-content">
        {/* Today's Status Card */}
        <div className="card mb-4">
          <div className="card-body">
            <h3 style={{ marginBottom: '1.5rem' }}>Today's Status</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
              <div style={{ textAlign: 'center', padding: '1.5rem', background: '#f9fafb', borderRadius: '12px' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
                  <i className="fas fa-sign-in-alt" style={{ color: todayAttendance?.check_in_time ? '#10b981' : '#6b7280' }}></i>
                </div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>Check In</div>
                <div style={{ fontSize: '1.5rem', fontWeight: '600' }}>
                  {formatTime(todayAttendance?.check_in_time)}
                </div>
              </div>

              <div style={{ textAlign: 'center', padding: '1.5rem', background: '#f9fafb', borderRadius: '12px' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
                  <i className="fas fa-sign-out-alt" style={{ color: todayAttendance?.check_out_time ? '#10b981' : '#6b7280' }}></i>
                </div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>Check Out</div>
                <div style={{ fontSize: '1.5rem', fontWeight: '600' }}>
                  {formatTime(todayAttendance?.check_out_time)}
                </div>
              </div>

              <div style={{ textAlign: 'center', padding: '1.5rem', background: '#f9fafb', borderRadius: '12px' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
                  <i className="fas fa-clock" style={{ color: todayAttendance?.working_hours ? '#3b82f6' : '#6b7280' }}></i>
                </div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>Working Hours</div>
                <div style={{ fontSize: '1.5rem', fontWeight: '600' }}>
                  {todayAttendance?.working_hours ? `${todayAttendance.working_hours}h` : '-'}
                </div>
              </div>

              <div style={{ textAlign: 'center', padding: '1.5rem', background: '#f9fafb', borderRadius: '12px' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
                  <i className="fas fa-info-circle" style={{ color: todayAttendance?.status ? '#8b5cf6' : '#6b7280' }}></i>
                </div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>Status</div>
                <div style={{ fontSize: '1.5rem', fontWeight: '600' }}>
                  {todayAttendance ? (
                    <span className={getStatusBadge(todayAttendance.status)}>
                      {todayAttendance.status}
                    </span>
                  ) : (
                    <span className="badge badge-danger">Not Marked</span>
                  )}
                </div>
              </div>
            </div>

            {/* Check In/Out Buttons */}
            {!todayAttendance?.check_in_time && (
              <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                <button 
                  className="btn btn-success btn-block" 
                  style={{ maxWidth: '300px' }}
                  onClick={handleCheckIn}
                  disabled={actionLoading}
                >
                  {actionLoading ? <span className="spinner"></span> : (
                    <>
                      <i className="fas fa-sign-in-alt"></i>
                      Check In
                    </>
                  )}
                </button>
                <p style={{ color: '#6b7280', fontSize: '0.875rem', marginTop: '0.5rem' }}>
                  Check-in available between 5:00 AM - 12:00 PM
                </p>
              </div>
            )}

            {todayAttendance?.check_in_time && !todayAttendance?.check_out_time && (
              <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                <button 
                  className="btn btn-warning btn-block" 
                  style={{ maxWidth: '300px' }}
                  onClick={handleCheckOut}
                  disabled={actionLoading}
                >
                  {actionLoading ? <span className="spinner"></span> : (
                    <>
                      <i className="fas fa-sign-out-alt"></i>
                      Check Out
                    </>
                  )}
                </button>
                <p style={{ color: '#6b7280', fontSize: '0.875rem', marginTop: '0.5rem' }}>
                  Check-out available after 6:00 PM
                </p>
              </div>
            )}

            {todayAttendance?.check_in_time && todayAttendance?.check_out_time && (
              <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                <div className="alert alert-success">
                  <i className="fas fa-check-circle"></i>
                  You have completed your attendance for today!
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Management Summary */}
        {isManagement && summary && (
          <div className="stats-grid mb-4">
            <div className="stat-card">
              <div className="stat-icon blue">
                <i className="fas fa-users"></i>
              </div>
              <div className="stat-info">
                <h4>{summary.total_employees || 0}</h4>
                <p>Total Employees</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green">
                <i className="fas fa-check"></i>
              </div>
              <div className="stat-info">
                <h4>{summary.present || 0}</h4>
                <p>Present Today</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon orange">
                <i className="fas fa-exclamation-triangle"></i>
              </div>
              <div className="stat-info">
                <h4>{summary.late || 0}</h4>
                <p>Late Today</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon purple">
                <i className="fas fa-percentage"></i>
              </div>
              <div className="stat-info">
                <h4>{summary.attendance_rate || 0}%</h4>
                <p>Attendance Rate</p>
              </div>
            </div>
          </div>
        )}

        {/* Attendance History */}
        <div className="card">
          <div className="card-header">
            <h3>Attendance History</h3>
          </div>
          <div className="card-body">
            {history.length === 0 ? (
              <div className="empty-state">
                <i className="fas fa-calendar-times"></i>
                <h3>No attendance records</h3>
                <p>Your attendance history will appear here</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Check In</th>
                      <th>Check Out</th>
                      <th>Working Hours</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((record) => (
                      <tr key={record.id}>
                        <td>{formatDate(record.date)}</td>
                        <td>{formatTime(record.check_in_time)}</td>
                        <td>{formatTime(record.check_out_time)}</td>
                        <td>{record.working_hours ? `${record.working_hours}h` : '-'}</td>
                        <td>
                          <span className={getStatusBadge(record.status)}>
                            {record.status}
                          </span>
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

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </>
  );
};

export default Attendance;
