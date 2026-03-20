import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardService } from '../services/api';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await dashboardService.getStats();
      setData(response.data);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading) {
    return (
      <div className="page-content">
        <div className="text-center">
          <div className="spinner" style={{ borderTopColor: '#4f46e5' }}></div>
          <p className="mt-2">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const isManagement = user?.role === 'admin' || user?.role === 'hr';

  return (
    <>
      <header className="header">
        <h2>Dashboard</h2>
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
        {/* Welcome Section */}
        <div className="card mb-4">
          <div className="card-body">
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
              {getGreeting()}, {user?.first_name}! 👋
            </h3>
            <p style={{ color: '#6b7280', margin: 0 }}>
              {isManagement 
                ? 'Welcome to HR Management Dashboard. Manage your workforce efficiently.' 
                : 'Welcome to your employee portal. Track your attendance, leaves, and more.'}
            </p>
          </div>
        </div>

        {/* Role Badge */}
        <div style={{ marginBottom: '1.5rem' }}>
          <span className={`badge ${user?.role === 'admin' ? 'badge-danger' : user?.role === 'hr' ? 'badge-warning' : 'badge-success'}`} style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
            {user?.role?.toUpperCase()}
          </span>
        </div>

        {/* Management Dashboard */}
        {isManagement && data?.stats && (
          <>
            <h4 style={{ marginBottom: '1rem', color: '#374151' }}>Overview</h4>
            <div className="stats-grid mb-4">
              <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/employees')}>
                <div className="stat-icon blue">
                  <i className="fas fa-users"></i>
                </div>
                <div className="stat-info">
                  <h4>{data.stats.total_employees || 0}</h4>
                  <p>Total Employees</p>
                </div>
              </div>

              <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/attendance')}>
                <div className="stat-icon green">
                  <i className="fas fa-user-check"></i>
                </div>
                <div className="stat-info">
                  <h4>{data.stats.present_today || 0}</h4>
                  <p>Present Today</p>
                </div>
              </div>

              <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/leave')}>
                <div className="stat-icon orange">
                  <i className="fas fa-calendar-alt"></i>
                </div>
                <div className="stat-info">
                  <h4>{data.stats.pending_leaves || 0}</h4>
                  <p>Pending Leaves</p>
                </div>
              </div>

              <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/jobs')}>
                <div className="stat-icon purple">
                  <i className="fas fa-briefcase"></i>
                </div>
                <div className="stat-info">
                  <h4>{data.stats.active_jobs || 0}</h4>
                  <p>Active Jobs</p>
                </div>
              </div>
            </div>

            {/* Additional Stats */}
            <div className="stats-grid mb-4">
              <div className="stat-card">
                <div className="stat-icon blue">
                  <i className="fas fa-exclamation-triangle"></i>
                </div>
                <div className="stat-info">
                  <h4>{data.stats.late_today || 0}</h4>
                  <p>Late Today</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon green">
                  <i className="fas fa-percentage"></i>
                </div>
                <div className="stat-info">
                  <h4>{data.stats.attendance_rate || 0}%</h4>
                  <p>Attendance Rate</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon purple">
                  <i className="fas fa-paper-plane"></i>
                </div>
                <div className="stat-info">
                  <h4>{data.stats.total_applications || 0}</h4>
                  <p>Total Applications</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon orange">
                  <i className="fas fa-inbox"></i>
                </div>
                <div className="stat-info">
                  <h4>{data.stats.new_applications || 0}</h4>
                  <p>New Applications</p>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <h4 style={{ marginBottom: '1rem', color: '#374151' }}>Quick Actions</h4>
            <div className="stats-grid mb-4">
              <button className="btn btn-primary" onClick={() => navigate('/employees')}>
                <i className="fas fa-user-plus"></i> Manage Employees
              </button>
              <button className="btn btn-warning" onClick={() => navigate('/leave')}>
                <i className="fas fa-check-circle"></i> Review Leaves
              </button>
              <button className="btn btn-success" onClick={() => navigate('/jobs')}>
                <i className="fas fa-plus"></i> Post New Job
              </button>
            </div>

            {/* Recent Activity */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              {/* Pending Leaves */}
              <div className="card">
                <div className="card-header">
                  <h3>Pending Leave Requests</h3>
                  <button className="btn btn-outline" onClick={() => navigate('/leave')}>
                    View All
                  </button>
                </div>
                <div className="card-body">
                  {data.recent_leaves?.length > 0 ? (
                    <div className="table-container">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Employee</th>
                            <th>Type</th>
                            <th>Days</th>
                          </tr>
                        </thead>
                        <tbody>
                          {data.recent_leaves.map((leave) => (
                            <tr key={leave.id}>
                              <td>{leave.employee_name}</td>
                              <td><span className="badge badge-primary">{leave.leave_type_display}</span></td>
                              <td>{leave.number_of_days}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p style={{ color: '#6b7280', textAlign: 'center' }}>No pending leaves</p>
                  )}
                </div>
              </div>

              {/* Recent Applications */}
              <div className="card">
                <div className="card-header">
                  <h3>New Applications</h3>
                  <button className="btn btn-outline" onClick={() => navigate('/jobs')}>
                    View All
                  </button>
                </div>
                <div className="card-body">
                  {data.recent_applications?.length > 0 ? (
                    <div className="table-container">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Applicant</th>
                            <th>Position</th>
                          </tr>
                        </thead>
                        <tbody>
                          {data.recent_applications.map((app) => (
                            <tr key={app.id}>
                              <td>{app.full_name}</td>
                              <td>{app.job_title}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p style={{ color: '#6b7280', textAlign: 'center' }}>No new applications</p>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Employee Dashboard */}
        {!isManagement && data?.stats && (
          <>
            {/* Today's Attendance Card */}
            <div className="card mb-4">
              <div className="card-header">
                <h3>Today's Attendance</h3>
              </div>
              <div className="card-body">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                  <div style={{ textAlign: 'center', padding: '1.5rem', background: '#f9fafb', borderRadius: '12px' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
                      <i className={`fas ${data.stats.present_today ? 'fa-check-circle' : 'fa-times-circle'}`} 
                         style={{ color: data.stats.present_today ? '#10b981' : '#ef4444' }}></i>
                    </div>
                    <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Status</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 600 }}>
                      {data.stats.present_today ? 'Present' : 'Not Marked'}
                    </div>
                  </div>

                  <div style={{ textAlign: 'center', padding: '1.5rem', background: '#f9fafb', borderRadius: '12px' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
                      <i className="fas fa-sign-in-alt" style={{ color: '#3b82f6' }}></i>
                    </div>
                    <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Check In</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 600 }}>
                      {data.stats.check_in_time || '-'}
                    </div>
                  </div>

                  <div style={{ textAlign: 'center', padding: '1.5rem', background: '#f9fafb', borderRadius: '12px' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
                      <i className="fas fa-sign-out-alt" style={{ color: '#f59e0b' }}></i>
                    </div>
                    <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Check Out</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 600 }}>
                      {data.stats.check_out_time || '-'}
                    </div>
                  </div>

                  <div style={{ textAlign: 'center', padding: '1.5rem', background: '#f9fafb', borderRadius: '12px' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
                      <i className="fas fa-clock" style={{ color: '#8b5cf6' }}></i>
                    </div>
                    <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Hours Worked</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 600 }}>
                      {data.stats.working_hours_today || 0}h
                    </div>
                  </div>
                </div>

                <button className="btn btn-primary mt-3" onClick={() => navigate('/attendance')}>
                  <i className="fas fa-clock"></i> Go to Attendance
                </button>
              </div>
            </div>

            {/* Stats Grid */}
            <h4 style={{ marginBottom: '1rem', color: '#374151' }}>Your Summary</h4>
            <div className="stats-grid mb-4">
              <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/leave')}>
                <div className="stat-icon orange">
                  <i className="fas fa-calendar-alt"></i>
                </div>
                <div className="stat-info">
                  <h4>{data.stats.pending_leaves || 0}</h4>
                  <p>Pending Leaves</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon green">
                  <i className="fas fa-check-circle"></i>
                </div>
                <div className="stat-info">
                  <h4>{data.stats.approved_leaves || 0}</h4>
                  <p>Approved Leaves</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon blue">
                  <i className="fas fa-percentage"></i>
                </div>
                <div className="stat-info">
                  <h4>{data.attendance_summary?.attendance_rate || 0}%</h4>
                  <p>Attendance Rate</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon purple">
                  <i className="fas fa-clock"></i>
                </div>
                <div className="stat-info">
                  <h4>{data.attendance_summary?.total_hours_worked || 0}h</h4>
                  <p>Hours This Month</p>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <h4 style={{ marginBottom: '1rem', color: '#374151' }}>Quick Actions</h4>
            <div className="stats-grid mb-4">
              <button className="btn btn-success" onClick={() => navigate('/attendance')}>
                <i className="fas fa-clock"></i> {data.stats.present_today ? 'Check Out' : 'Check In'}
              </button>
              <button className="btn btn-warning" onClick={() => navigate('/leave')}>
                <i className="fas fa-calendar-plus"></i> Apply for Leave
              </button>
              <button className="btn btn-primary" onClick={() => navigate('/jobs')}>
                <i className="fas fa-briefcase"></i> Browse Jobs
              </button>
            </div>

            {/* Recent Activity */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              {/* Recent Leaves */}
              <div className="card">
                <div className="card-header">
                  <h3>Recent Leave Requests</h3>
                  <button className="btn btn-outline" onClick={() => navigate('/leave')}>
                    View All
                  </button>
                </div>
                <div className="card-body">
                  {data.recent_leaves?.length > 0 ? (
                    <div className="table-container">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Type</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {data.recent_leaves.map((leave) => (
                            <tr key={leave.id}>
                              <td>{leave.leave_type_display}</td>
                              <td>
                                <span className={`badge ${
                                  leave.status === 'approved' ? 'badge-success' :
                                  leave.status === 'rejected' ? 'badge-danger' :
                                  'badge-warning'
                                }`}>
                                  {leave.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p style={{ color: '#6b7280', textAlign: 'center' }}>No leave requests</p>
                  )}
                </div>
              </div>

              {/* My Applications */}
              <div className="card">
                <div className="card-header">
                  <h3>My Applications</h3>
                  <button className="btn btn-outline" onClick={() => navigate('/jobs')}>
                    View All
                  </button>
                </div>
                <div className="card-body">
                  {data.recent_applications?.length > 0 ? (
                    <div className="table-container">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Position</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {data.recent_applications.map((app) => (
                            <tr key={app.id}>
                              <td>{app.job_title}</td>
                              <td>
                                <span className={`badge ${
                                  app.status === 'hired' ? 'badge-success' :
                                  app.status === 'rejected' ? 'badge-danger' :
                                  app.status === 'interview' ? 'badge-warning' :
                                  'badge-primary'
                                }`}>
                                  {app.status_display}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p style={{ color: '#6b7280', textAlign: 'center' }}>No applications</p>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default Dashboard;
