import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';
import Toast from '../components/Toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
  });
  const [passwordData, setPasswordData] = useState({
    old_password: '',
    new_password: '',
    new_password_confirm: '',
  });
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await authService.updateProfile(formData);
      updateUser(response.data);
      showToast('Profile updated successfully', 'success');
      setEditMode(false);
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    
    if (passwordData.new_password !== passwordData.new_password_confirm) {
      showToast('New passwords do not match', 'error');
      return;
    }
    
    if (passwordData.new_password.length < 8) {
      showToast('Password must be at least 8 characters', 'error');
      return;
    }
    
    setLoading(true);
    
    try {
      await authService.changePassword(passwordData);
      showToast('Password changed successfully', 'success');
      setPasswordData({ old_password: '', new_password: '', new_password_confirm: '' });
      setShowPasswordForm(false);
    } catch (error) {
      showToast(error.response?.data?.errors?.new_password?.[0] || 'Failed to change password', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className="header">
        <h2>My Profile</h2>
      </header>

      <div className="page-content">
        {/* Profile Header */}
        <div className="card mb-4">
          <div className="card-body">
            <div className="profile-header">
              <div className="profile-avatar">
                {user?.first_name?.[0]}{user?.last_name?.[0]}
              </div>
              <div className="profile-info">
                <h2>{user?.first_name} {user?.last_name}</h2>
                <p>{user?.email}</p>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <span className={`badge ${user?.role === 'admin' ? 'badge-warning' : 'badge-success'}`}>
                    {user?.role}
                  </span>
                  <span className="badge badge-primary">
                    {user?.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Details */}
        <div style={{ display: 'grid', gridTemplateColumns: user?.role === 'admin' ? '2fr 1fr' : '1fr', gap: '1.5rem' }}>
          {/* Personal Information */}
          <div className="card">
            <div className="card-header">
              <h3>Personal Information</h3>
              {!editMode && (
                <button className="btn btn-outline" onClick={() => setEditMode(true)}>
                  <i className="fas fa-edit"></i>
                  Edit
                </button>
              )}
            </div>
            <div className="card-body">
              {editMode ? (
                <form onSubmit={handleUpdateProfile}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                      <label className="form-label">First Name</label>
                      <input
                        type="text"
                        name="first_name"
                        className="form-control"
                        value={formData.first_name}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Last Name</label>
                      <input
                        type="text"
                        name="last_name"
                        className="form-control"
                        value={formData.last_name}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input
                      type="email"
                      className="form-control"
                      value={user?.email}
                      disabled
                    />
                    <small style={{ color: '#6b7280' }}>Email cannot be changed</small>
                  </div>
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                      {loading ? <span className="spinner"></span> : 'Save Changes'}
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-outline" 
                      onClick={() => {
                        setEditMode(false);
                        setFormData({
                          first_name: user?.first_name || '',
                          last_name: user?.last_name || '',
                        });
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ color: '#6b7280', fontSize: '0.875rem' }}>First Name</label>
                    <p style={{ fontWeight: 500, marginTop: '0.25rem' }}>{user?.first_name}</p>
                  </div>
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ color: '#6b7280', fontSize: '0.875rem' }}>Last Name</label>
                    <p style={{ fontWeight: 500, marginTop: '0.25rem' }}>{user?.last_name}</p>
                  </div>
                  <div>
                    <label style={{ color: '#6b7280', fontSize: '0.875rem' }}>Email Address</label>
                    <p style={{ fontWeight: 500, marginTop: '0.25rem' }}>{user?.email}</p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Password Change & Account Info */}
          <div>
            {/* Change Password */}
            <div className="card mb-4">
              <div className="card-header">
                <h3>Change Password</h3>
              </div>
              <div className="card-body">
                {!showPasswordForm ? (
                  <button 
                    className="btn btn-outline btn-block" 
                    onClick={() => setShowPasswordForm(true)}
                  >
                    <i className="fas fa-key"></i>
                    Change Password
                  </button>
                ) : (
                  <form onSubmit={handleChangePassword}>
                    <div className="form-group">
                      <label className="form-label">Current Password</label>
                      <input
                        type="password"
                        name="old_password"
                        className="form-control"
                        value={passwordData.old_password}
                        onChange={handlePasswordChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">New Password</label>
                      <input
                        type="password"
                        name="new_password"
                        className="form-control"
                        value={passwordData.new_password}
                        onChange={handlePasswordChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Confirm New Password</label>
                      <input
                        type="password"
                        name="new_password_confirm"
                        className="form-control"
                        value={passwordData.new_password_confirm}
                        onChange={handlePasswordChange}
                        required
                      />
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? <span className="spinner"></span> : 'Update'}
                      </button>
                      <button 
                        type="button" 
                        className="btn btn-outline" 
                        onClick={() => {
                          setShowPasswordForm(false);
                          setPasswordData({ old_password: '', new_password: '', new_password_confirm: '' });
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {/* Account Information */}
            <div className="card">
              <div className="card-header">
                <h3>Account Information</h3>
              </div>
              <div className="card-body">
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ color: '#6b7280', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                    Role
                  </label>
                  <p style={{ fontWeight: 500, marginTop: '0.25rem', textTransform: 'capitalize' }}>
                    {user?.role}
                  </p>
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ color: '#6b7280', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                    Status
                  </label>
                  <p style={{ fontWeight: 500, marginTop: '0.25rem' }}>
                    <span className={`badge ${user?.is_active ? 'badge-success' : 'badge-danger'}`}>
                      {user?.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </p>
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ color: '#6b7280', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                    Member Since
                  </label>
                  <p style={{ fontWeight: 500, marginTop: '0.25rem' }}>
                    {user?.created_at ? new Date(user.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    }) : '-'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </>
  );
};

export default Profile;
