import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jobService, applicationService } from '../services/api';
import Toast from '../components/Toast';
import JobModal from '../components/JobModal';

const Jobs = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [toast, setToast] = useState(null);
  const [activeTab, setActiveTab] = useState('jobs');
  const [refreshKey, setRefreshKey] = useState(0);

  const isManagement = user?.role === 'admin' || user?.role === 'hr';
  console.log('User role:', user?.role, 'isManagement:', isManagement);

  useEffect(() => {
    loadData();
  }, [refreshKey]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [jobsRes, appsRes] = await Promise.all([
        jobService.getAll(),
        applicationService.getMyApplications()
      ]);
      setJobs(jobsRes.data?.results || jobsRes.data || []);
      setMyApplications(appsRes.data || []);
    } catch (error) {
      showToast('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveJob = async (formData) => {
    try {
      if (editingJob) {
        await jobService.update(editingJob.id, formData);
        showToast('Job updated successfully!', 'success');
      } else {
        await jobService.create(formData);
        showToast('Job posted successfully!', 'success');
      }
      setShowModal(false);
      setEditingJob(null);
      setRefreshKey(k => k + 1);
    } catch (error) {
      const errMsg = error.response?.data?.errors
        ? Object.values(error.response.data.errors).flat().join(', ')
        : error.response?.data?.message || 'Failed to save job';
      showToast(errMsg, 'error');
      throw error;
    }
  };

  const handleDeleteJob = async (job) => {
    if (!window.confirm(`Are you sure you want to delete "${job.title}"?`)) return;
    
    try {
      await jobService.delete(job.id);
      showToast('Job deleted successfully', 'success');
      setRefreshKey(k => k + 1);
    } catch (error) {
      showToast('Failed to delete job', 'error');
    }
  };

  const handleEditJob = (job) => {
    console.log('Editing job:', job);
    setEditingJob(job);
    setShowModal(true);
  };

  const handleAddJob = () => {
    console.log('Opening add job modal');
    setEditingJob(null);
    setShowModal(true);
  };

  const handleApply = async (job) => {
    try {
      await applicationService.apply({
        job: job.id,
        full_name: `${user.first_name} ${user.last_name}`,
        email: user.email,
        phone: '',
        cover_letter: '',
        linkedin_url: '',
        portfolio_url: ''
      });
      showToast('Application submitted successfully!', 'success');
      setRefreshKey(k => k + 1);
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to apply', 'error');
    }
  };

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const formatSalary = (job) => {
    if (job.salary_min && job.salary_max) {
      return `$${Number(job.salary_min).toLocaleString()} - $${Number(job.salary_max).toLocaleString()}`;
    } else if (job.salary_min) {
      return `From $${Number(job.salary_min).toLocaleString()}`;
    } else if (job.salary_max) {
      return `Up to $${Number(job.salary_max).toLocaleString()}`;
    }
    return 'Salary not specified';
  };

  const isApplied = (jobId) => {
    return myApplications.some(app => app.job === jobId);
  };

  const openJobDetail = (jobId) => {
    navigate(`/jobs/${jobId}`);
  };

  return (
    <>
      <header className="header">
        <h2>Job Portal</h2>
        {isManagement ? (
          <div className="header-actions">
            <button className="btn btn-primary" onClick={handleAddJob}>
              <i className="fas fa-plus"></i>
              Post New Job
            </button>
          </div>
        ) : (
          <div className="header-actions">
            <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>
              Logged in as: <strong>{user?.role}</strong>
            </span>
          </div>
        )}
      </header>

      <div className="page-content">
        {/* Tabs */}
        <div className="card mb-4">
          <div className="card-body" style={{ padding: 0 }}>
            <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb' }}>
              <button
                onClick={() => setActiveTab('jobs')}
                style={{
                  padding: '1rem 1.5rem',
                  border: 'none',
                  background: activeTab === 'jobs' ? '#4f46e5' : 'transparent',
                  color: activeTab === 'jobs' ? 'white' : '#6b7280',
                  cursor: 'pointer',
                  fontWeight: 500
                }}
              >
                <i className="fas fa-briefcase"></i> Available Jobs
              </button>
              <button
                onClick={() => setActiveTab('myApplications')}
                style={{
                  padding: '1rem 1.5rem',
                  border: 'none',
                  background: activeTab === 'myApplications' ? '#4f46e5' : 'transparent',
                  color: activeTab === 'myApplications' ? 'white' : '#6b7280',
                  cursor: 'pointer',
                  fontWeight: 500
                }}
              >
                <i className="fas fa-paper-plane"></i> My Applications
                {myApplications.length > 0 && (
                  <span style={{ marginLeft: '0.5rem', background: '#ef4444', color: 'white', padding: '2px 8px', borderRadius: '10px', fontSize: '0.75rem' }}>
                    {myApplications.length}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Jobs List */}
        {activeTab === 'jobs' && (
          <>
            {loading ? (
              <div className="text-center">
                <div className="spinner" style={{ borderTopColor: '#4f46e5' }}></div>
              </div>
            ) : jobs.length === 0 ? (
              <div className="card">
                <div className="card-body">
                  <div className="empty-state">
                    <i className="fas fa-briefcase"></i>
                    <h3>No jobs available</h3>
                    <p>Check back later for new opportunities</p>
                    {isManagement && (
                      <button className="btn btn-primary mt-3" onClick={handleAddJob}>
                        <i className="fas fa-plus"></i> Post First Job
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '1.5rem' }}>
                {jobs.map((job) => (
                  <div key={job.id} className="card">
                    <div className="card-body">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: 600, margin: 0 }}>{job.title}</h3>
                            <span className="badge badge-primary">{job.department}</span>
                            {!job.is_active && <span className="badge badge-danger">Closed</span>}
                          </div>
                          
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', color: '#6b7280', fontSize: '0.9rem', marginBottom: '1rem' }}>
                            <span><i className="fas fa-map-marker-alt"></i> {job.location}</span>
                            <span><i className="fas fa-clock"></i> {job.employment_type?.replace('_', ' ')}</span>
                            <span><i className="fas fa-briefcase"></i> {job.experience_level} experience</span>
                            <span><i className="fas fa-dollar-sign"></i> {formatSalary(job)}</span>
                          </div>

                          <p style={{ color: '#374151', marginBottom: '1rem', lineHeight: 1.6 }}>
                            {job.description?.substring(0, 200)}
                            {job.description?.length > 200 && '...'}
                          </p>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <button 
                              className="btn btn-primary"
                              onClick={() => openJobDetail(job.id)}
                            >
                              View Details
                            </button>
                            {isApplied(job.id) && (
                              <span className="badge badge-success" style={{ padding: '0.5rem 1rem' }}>
                                <i className="fas fa-check-circle"></i> Applied
                              </span>
                            )}
                            <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                              {job.application_count || 0} application(s)
                            </span>
                          </div>
                        </div>

                        {isManagement && (
                          <div className="action-buttons">
                            <button 
                              className="btn-icon edit" 
                              title="Edit"
                              onClick={() => handleEditJob(job)}
                            >
                              <i className="fas fa-edit"></i>
                            </button>
                            <button 
                              className="btn-icon delete" 
                              title="Delete"
                              onClick={() => handleDeleteJob(job)}
                            >
                              <i className="fas fa-trash"></i>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* My Applications */}
        {activeTab === 'myApplications' && (
          <div className="card">
            <div className="card-body">
              {myApplications.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-paper-plane"></i>
                  <h3>No applications yet</h3>
                  <p>Browse available jobs and apply</p>
                  <button className="btn btn-primary mt-3" onClick={() => setActiveTab('jobs')}>
                    Browse Jobs
                  </button>
                </div>
              ) : (
                <div className="table-container">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Position</th>
                        <th>Applied Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {myApplications.map((app) => (
                        <tr key={app.id}>
                          <td>
                            <div style={{ fontWeight: 500 }}>{app.job_title}</div>
                          </td>
                          <td>{new Date(app.created_at).toLocaleDateString()}</td>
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
              )}
            </div>
          </div>
        )}
      </div>

      {/* Job Modal */}
      {showModal && (
        <JobModal
          job={editingJob}
          onClose={() => {
            console.log('Closing modal');
            setShowModal(false);
            setEditingJob(null);
          }}
          onSave={handleSaveJob}
        />
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </>
  );
};

export default Jobs;
