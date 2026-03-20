import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jobService, applicationService } from '../services/api';
import Toast from '../components/Toast';

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [formData, setFormData] = useState({
    full_name: `${user?.first_name || ''} ${user?.last_name || ''}`.trim(),
    email: user?.email || '',
    phone: '',
    cover_letter: '',
    linkedin_url: '',
    portfolio_url: ''
  });

  useEffect(() => {
    loadJob();
  }, [id]);

  const loadJob = async () => {
    setLoading(true);
    try {
      const response = await jobService.getById(id);
      setJob(response.data);
      
      if (user) {
        const appsRes = await applicationService.getMyApplications();
        const myApps = appsRes.data || [];
        setHasApplied(myApps.some(app => app.job === parseInt(id)));
      }
    } catch (error) {
      showToast('Failed to load job details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setApplying(true);
    
    try {
      await applicationService.apply({
        job: parseInt(id),
        ...formData
      });
      showToast('Application submitted successfully!', 'success');
      setShowApplyModal(false);
      setHasApplied(true);
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to submit application', 'error');
    } finally {
      setApplying(false);
    }
  };

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  if (loading) {
    return (
      <div className="page-content">
        <div className="text-center">
          <div className="spinner" style={{ borderTopColor: '#4f46e5' }}></div>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="page-content">
        <div className="card">
          <div className="card-body">
            <div className="empty-state">
              <i className="fas fa-briefcase"></i>
              <h3>Job not found</h3>
              <button className="btn btn-primary mt-3" onClick={() => navigate('/jobs')}>
                Back to Jobs
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <header className="header">
        <h2>Job Details</h2>
        <button className="btn btn-outline" onClick={() => navigate('/jobs')}>
          <i className="fas fa-arrow-left"></i> Back to Jobs
        </button>
      </header>

      <div className="page-content">
        <div className="card">
          <div className="card-body">
            {/* Job Header */}
            <div style={{ marginBottom: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                <h1 style={{ fontSize: '2rem', margin: 0 }}>{job.title}</h1>
                <span className="badge badge-primary" style={{ fontSize: '1rem' }}>{job.department}</span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', color: '#6b7280', fontSize: '1rem' }}>
                <span><i className="fas fa-map-marker-alt"></i> {job.location}</span>
                <span><i className="fas fa-clock"></i> {job.employment_type?.replace('_', ' ')}</span>
                <span><i className="fas fa-briefcase"></i> {job.experience_level} experience</span>
                <span><i className="fas fa-users"></i> {job.vacancy} vacancy</span>
              </div>

              {job.salary_min || job.salary_max ? (
                <div style={{ marginTop: '0.5rem', fontSize: '1.125rem', fontWeight: 600, color: '#10b981' }}>
                  <i className="fas fa-dollar-sign"></i> {formatSalary(job)}
                </div>
              ) : null}
            </div>

            {/* Apply Button */}
            <div style={{ marginBottom: '2rem' }}>
              {hasApplied ? (
                <div className="alert alert-success">
                  <i className="fas fa-check-circle"></i>
                  You have already applied for this position
                </div>
              ) : job.is_active ? (
                <button 
                  className="btn btn-primary btn-block"
                  style={{ maxWidth: '300px' }}
                  onClick={() => setShowApplyModal(true)}
                >
                  <i className="fas fa-paper-plane"></i> Apply Now
                </button>
              ) : (
                <div className="alert alert-warning">
                  <i className="fas fa-exclamation-triangle"></i>
                  This position is no longer accepting applications
                </div>
              )}
            </div>

            {/* Job Details */}
            <div style={{ display: 'grid', gap: '2rem' }}>
              {job.description && (
                <div>
                  <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <i className="fas fa-file-alt" style={{ color: '#4f46e5' }}></i>
                    Job Description
                  </h3>
                  <p style={{ lineHeight: 1.8, color: '#374151' }}>{job.description}</p>
                </div>
              )}

              {job.requirements && (
                <div>
                  <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <i className="fas fa-list-ul" style={{ color: '#4f46e5' }}></i>
                    Requirements
                  </h3>
                  <ul style={{ lineHeight: 2, color: '#374151', paddingLeft: '1.5rem' }}>
                    {job.requirements.split('\n').map((req, i) => (
                      <li key={i}>{req}</li>
                    ))}
                  </ul>
                </div>
              )}

              {job.responsibilities && (
                <div>
                  <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <i className="fas fa-tasks" style={{ color: '#4f46e5' }}></i>
                    Responsibilities
                  </h3>
                  <ul style={{ lineHeight: 2, color: '#374151', paddingLeft: '1.5rem' }}>
                    {job.responsibilities.split('\n').map((res, i) => (
                      <li key={i}>{res}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Job Meta */}
            <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid #e5e7eb', color: '#6b7280', fontSize: '0.875rem' }}>
              <div style={{ display: 'flex', gap: '2rem' }}>
                {job.created_by_name && (
                  <span><i className="fas fa-user"></i> Posted by {job.created_by_name}</span>
                )}
                <span><i className="fas fa-calendar"></i> Posted on {new Date(job.created_at).toLocaleDateString()}</span>
                {job.deadline && (
                  <span><i className="fas fa-calendar-times"></i> Deadline: {new Date(job.deadline).toLocaleDateString()}</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="modal-overlay" onClick={() => setShowApplyModal(false)}>
          <div className="modal" style={{ maxWidth: '600px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Apply for {job.title}</h3>
              <button className="modal-close" onClick={() => setShowApplyModal(false)}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <form onSubmit={handleApply}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input
                    type="email"
                    className="form-control"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input
                    type="tel"
                    className="form-control"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Cover Letter</label>
                  <textarea
                    className="form-control"
                    rows="4"
                    placeholder="Tell us why you're a great fit..."
                    value={formData.cover_letter}
                    onChange={(e) => setFormData({ ...formData, cover_letter: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">LinkedIn URL</label>
                  <input
                    type="url"
                    className="form-control"
                    placeholder="https://linkedin.com/in/..."
                    value={formData.linkedin_url}
                    onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Portfolio URL</label>
                  <input
                    type="url"
                    className="form-control"
                    placeholder="https://..."
                    value={formData.portfolio_url}
                    onChange={(e) => setFormData({ ...formData, portfolio_url: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowApplyModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={applying}>
                  {applying ? <span className="spinner"></span> : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </>
  );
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

export default JobDetail;
