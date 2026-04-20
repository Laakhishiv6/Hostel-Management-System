import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const studentNav = [
    { to: '/dashboard', icon: '⊞', label: 'Dashboard' },
    { to: '/my-leaves', icon: '📋', label: 'My Leave Applications' },
    { to: '/my-complaints', icon: '⚠️', label: 'My Complaints' },
  ];

  const wardenNav = [
    { to: '/dashboard', icon: '⊞', label: 'Dashboard' },
    { to: '/all-leaves', icon: '📋', label: 'Leave Requests' },
    { to: '/all-complaints', icon: '⚠️', label: 'Complaints' },
    { to: '/students', icon: '👥', label: 'Students' },
  ];

  const navItems = user?.role === 'warden' ? wardenNav : studentNav;

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h2>🏛️ Smart <span>Hostel</span></h2>
          <p>Management System</p>
        </div>
        <nav className="sidebar-nav">
          <div className="nav-section-label">Navigation</div>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <div className="user-info">
              <p>{user?.name}</p>
              <span>{user?.role}</span>
            </div>
          </div>
          <button
            className="btn btn-outline"
            style={{ width: '100%', marginTop: 10, justifyContent: 'center' }}
            onClick={handleLogout}
          >
            🚪 Logout
          </button>
        </div>
      </aside>
      <main className="main-content">{children}</main>
    </div>
  );
}
