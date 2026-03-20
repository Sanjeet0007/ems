import { useState, useEffect } from 'react';

const JobModal = ({ job, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requirements: '',
    responsibilities: '',
    department: 'engineering',
    location: '',
    employment_type: 'full_time',
    experience_level: 'fresher',
    salary_min: '',
    salary_max: '',
    vacancy: 1,
    is_active: true,
    deadline: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (job) {
      setFormData({
        title: job.title || '',
        description: job.description || '',
        requirements: job.requirements || '',
        responsibilities: job.responsibilities || '',
        department: job.department || 'engineering',
        location: job.location || '',
        employment_type: job.employment_type || 'full_time',
        experience_level: job.experience_level || 'fresher',
        salary_min: job.salary_min || '',
        salary_max: job.salary_max || '',
        vacancy: job.vacancy || 1,
        is_active: job.is_active !== undefined ? job.is_active : true,
        deadline: job.deadline || ''
      });
    }
  }, [job]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.requirements.trim()) newErrors.requirements = 'Requirements are required';
    if (!formData.location.trim()) newErrors.location = 'Location is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    setLoading(true);
    try {
      const data = {
        ...formData,
        salary_min: formData.salary_min ? parseFloat(formData.salary_min) : null,
        salary_max: formData.salary_max ? parseFloat(formData.salary_max) : null,
        vacancy: parseInt(formData.vacancy) || 1,
        deadline: formData.deadline || null
      };
      await onSave(data);
    } catch (error) {
      // Error handled by parent
    } finally {
      setLoading(false);
    }
  };

  const departments = [
    { value: 'engineering', label: 'Engineering' },
    { value: 'marketing', label: 'Marketing' },
    { value: 'sales', label: 'Sales' },
    { value: 'hr', label: 'Human Resources' },
    { value: 'finance', label: 'Finance' },
    { value: 'operations', label: 'Operations' },
    { value: 'design', label: 'Design' },
    { value: 'support', label: 'Customer Support' },
    { value: 'management', label: 'Management' }
  ];

  const employmentTypes = [
    { value: 'full_time', label: 'Full Time' },
    { value: 'part_time', label: 'Part Time' },
    { value: 'contract', label: 'Contract' },
    { value: 'internship', label: 'Internship' },
    { value: 'remote', label: 'Remote' }
  ];

  const experienceLevels = [
    { value: 'fresher', label: 'Fresher' },
    { value: '1-2', label: '1-2 Years' },
    { value: '3-5', label: '3-5 Years' },
    { value: '5-10', label: '5-10 Years' },
    { value: '10+', label: '10+ Years' }
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: '700px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{job ? 'Edit Job' : 'Post New Job'}</h3>
          <button className="modal-close" onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Job Title *</label>
              <input
                type="text"
                name="title"
                className="form-control"
                placeholder="e.g. Senior Software Engineer"
                value={formData.title}
                onChange={handleChange}
              />
              {errors.title && <small style={{ color: '#ef4444' }}>{errors.title}</small>}
            </div>

            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea
                name="description"
                className="form-control"
                rows="4"
                placeholder="Describe the role..."
                value={formData.description}
                onChange={handleChange}
              />
              {errors.description && <small style={{ color: '#ef4444' }}>{errors.description}</small>}
            </div>

            <div className="form-group">
              <label className="form-label">Requirements *</label>
              <textarea
                name="requirements"
                className="form-control"
                rows="4"
                placeholder="List requirements (one per line)"
                value={formData.requirements}
                onChange={handleChange}
              />
              {errors.requirements && <small style={{ color: '#ef4444' }}>{errors.requirements}</small>}
            </div>

            <div className="form-group">
              <label className="form-label">Responsibilities</label>
              <textarea
                name="responsibilities"
                className="form-control"
                rows="3"
                placeholder="List responsibilities (one per line)"
                value={formData.responsibilities}
                onChange={handleChange}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Department</label>
                <select name="department" className="form-select" value={formData.department} onChange={handleChange}>
                  {departments.map((d) => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Location *</label>
                <input
                  type="text"
                  name="location"
                  className="form-control"
                  placeholder="e.g. New York, NY"
                  value={formData.location}
                  onChange={handleChange}
                />
                {errors.location && <small style={{ color: '#ef4444' }}>{errors.location}</small>}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Employment Type</label>
                <select name="employment_type" className="form-select" value={formData.employment_type} onChange={handleChange}>
                  {employmentTypes.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Experience Level</label>
                <select name="experience_level" className="form-select" value={formData.experience_level} onChange={handleChange}>
                  {experienceLevels.map((e) => (
                    <option key={e.value} value={e.value}>{e.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Min Salary ($)</label>
                <input
                  type="number"
                  name="salary_min"
                  className="form-control"
                  placeholder="e.g. 50000"
                  value={formData.salary_min}
                  onChange={handleChange}
                  min="0"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Max Salary ($)</label>
                <input
                  type="number"
                  name="salary_max"
                  className="form-control"
                  placeholder="e.g. 80000"
                  value={formData.salary_max}
                  onChange={handleChange}
                  min="0"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Vacancies</label>
                <input
                  type="number"
                  name="vacancy"
                  className="form-control"
                  value={formData.vacancy}
                  onChange={handleChange}
                  min="1"
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Application Deadline</label>
                <input
                  type="date"
                  name="deadline"
                  className="form-control"
                  value={formData.deadline}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={formData.is_active}
                    onChange={handleChange}
                  />
                  Active (Accepting Applications)
                </label>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner"></span> : (job ? 'Update Job' : 'Post Job')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default JobModal;
