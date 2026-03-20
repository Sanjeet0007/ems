import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import { leaveService, applicationService } from '../services/api';

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState(0);

  useEffect(() => {
    if (user?.role === 'admin' || user?.role === 'hr') {
      loadNotifications();
    }
  }, [user]);

  const loadNotifications = async () => {
    try {
      const [leaves, apps] = await Promise.all([
        leaveService.getPendingCount(),
        applicationService.getPendingCount()
      ]);
      setNotifications((leaves?.count || 0) + (apps?.count || 0));
    } catch (error) {
      console.log('Error loading notifications');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getInitials = () => {
    if (!user) return 'U';
    return `${user.first_name?.[0] || ''}${user.last_name?.[0] || ''}`.toUpperCase();
  };

  const isManagement = user?.role === 'admin' || user?.role === 'hr';

  return (
    <div className="layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <i className="fas fa-users-cog"></i>
            <h1>HRM</h1>
          </div>
        </div>
        
        <nav className="sidebar-nav">
          <NavLink to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <i className="fas fa-chart-pie"></i>
            Dashboard
          </NavLink>
          
          {(user?.role === 'admin' || user?.role === 'hr') && (
            <>
              <NavLink to="/employees" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <i className="fas fa-user-tie"></i>
                Employees
              </NavLink>
            </>
          )}
          
          <NavLink to="/attendance" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <i className="fas fa-clock"></i>
            Attendance
          </NavLink>
          
          <NavLink to="/leave" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <i className="fas fa-calendar-alt"></i>
            Leave
            {notifications > 0 && (
              <span className="badge" style={{ 
                background: '#ef4444', 
                color: 'white',
                padding: '2px 8px',
                borderRadius: '10px',
                fontSize: '0.7rem',
                marginLeft: 'auto'
              }}>
                {notifications}
              </span>
            )}
          </NavLink>
          
          <NavLink to="/jobs" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <i className="fas fa-briefcase"></i>
            Jobs
          </NavLink>
          
          <NavLink to="/profile" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <i className="fas fa-user-circle"></i>
            Profile
          </NavLink>
        </nav>
        
        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{getInitials()}</div>
            <div className="user-details">
              <h4>{user?.first_name} {user?.last_name}</h4>
              <p>{user?.role}</p>
            </div>
          </div>
          <button className="btn btn-outline btn-block" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i>
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
