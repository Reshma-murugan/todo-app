import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import './Navigation.css';
import { NotificationsIcon, LightModeIcon, DarkModeIcon } from './icons';

function Navigation({ 
  filter, 
  setFilter, 
  clearCompleted, 
  completedCount, 
  totalCount,
  // New optional props leveraging the reference API
  todoCount, // typically overdue count
  onCategorySelect, // function(category: 'all'|'active'|'completed')
}) {
  const { user, logout } = useAuth();
  const { mode, toggleTheme } = useTheme();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [notificationMenuOpen, setNotificationMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowProfileDropdown(false);
        setNotificationMenuOpen(false);
      }
    };

    const handleEscapeKey = (event) => {
      if (event.key === 'Escape') {
        setShowProfileDropdown(false);
        setNotificationMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscapeKey);
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscapeKey);
    };
  }, []);

  // Track scroll for potential UI tweaks
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 0);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Reflect theme mode on document for CSS to target
  useEffect(() => {
    if (mode) {
      document.documentElement.setAttribute('data-theme', mode);
    }
  }, [mode]);

  const handleLogout = () => {
    logout();
    setShowProfileDropdown(false);
  };

  const toggleProfileDropdown = () => {
    setShowProfileDropdown(!showProfileDropdown);
  };

  const getInitials = (username) => {
    return username ? username.charAt(0).toUpperCase() : 'U';
  };

  return (
    <nav className={`navigation ${scrolled ? 'navigation-scrolled' : ''}`}>
      <div className="nav-content">
        <div className="nav-left">
          <Link to="/" className="nav-title-link">
            <h1 className="nav-title">PlanStack</h1>
          </Link>
        </div>
        
        {/* Center section removed: filter buttons no longer shown in Navigation */}

        <div className="nav-right">
          {/* Theme toggle */}
          <button
            className="icon-button"
            onClick={toggleTheme}
            aria-label={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}
            style={{ marginRight: '0.5rem' }}
          >
            {mode === 'light' ? (
              <span style={{ fontSize: 18 }}><DarkModeIcon /></span>
            ) : (
              <span style={{ fontSize: 18 }}><LightModeIcon /></span>
            )}
          </button>

          {/* Notification icon with badge */}
          <div className="badge" style={{ marginRight: '0.5rem' }}>
            <button 
              className="icon-button"
              onClick={() => setNotificationMenuOpen(!notificationMenuOpen)}
              aria-label={`${todoCount || 0} tasks need attention`}
            >
              <span style={{ fontSize: 18 }}><NotificationsIcon /></span>
            </button>
            {Boolean(todoCount) && (
              <span className="badge-dot" aria-hidden="true"></span>
            )}
          </div>

          {/* Clear Completed button removed from Navigation */}
          
          <div className="profile-section" ref={dropdownRef}>
            <button 
              className="profile-button"
              onClick={toggleProfileDropdown}
              aria-label="User menu"
              aria-expanded={showProfileDropdown}
              aria-haspopup="true"
            >
              <div className="profile-avatar">
                {getInitials(user?.username)}
              </div>
              <span className="profile-username">{user?.username || 'User'}</span>
              <svg 
                className={`dropdown-arrow ${showProfileDropdown ? 'open' : ''}`}
                width="12" 
                height="12" 
                viewBox="0 0 12 12"
                aria-hidden="true"
              >
                <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="2" fill="none"/>
              </svg>
            </button>
            
            {showProfileDropdown && (
              <div className="profile-dropdown" role="menu" aria-label="User menu">
                <div className="dropdown-header">
                  <div className="dropdown-avatar">
                    {getInitials(user?.username)}
                  </div>
                  <div className="dropdown-user-info">
                    <div className="dropdown-username">{user?.username || 'User'}</div>
                    {user?.email && (
                      <div className="dropdown-email">{user.email}</div>
                    )}
                  </div>
                </div>
                <Link 
                  to="/profile" 
                  className="dropdown-link"
                  onClick={() => setShowProfileDropdown(false)}
                  role="menuitem"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4zm-1-.004c-.001-.246-.154-.986-.832-1.664C11.516 10.68 10.289 10 8 10c-2.29 0-3.516.68-4.168 1.332-.678.678-.83 1.418-.832 1.664h10z"/>
                  </svg>
                  View Profile
                </Link>
                <div className="dropdown-divider"></div>
                <button 
                  className="logout-button"
                  onClick={handleLogout}
                  role="menuitem"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <path d="M6 2a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1H6zM5 3a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V3z"/>
                    <path d="M11.5 8a.5.5 0 0 1-.5.5H8a.5.5 0 0 1 0-1h3a.5.5 0 0 1 .5.5z"/>
                    <path d="M10.146 7.146a.5.5 0 0 1 .708.708L9.707 8.5l1.147 1.146a.5.5 0 0 1-.708.708L8.793 8.5l1.353-1.354z"/>
                  </svg>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Notification dropdown */}
      {notificationMenuOpen && (
        <div 
          className="menu"
          style={{ position: 'fixed', top: '64px', right: '16px', zIndex: 1000 }}
        >
          <div className="menu-item">You have {todoCount || 0} overdue tasks</div>
        </div>
      )}

      {/* Overlay for closing menus */}
      {notificationMenuOpen && (
        <div
          onClick={() => { setNotificationMenuOpen(false); }}
          style={{ position: 'fixed', inset: 0, zIndex: 999 }}
        />
      )}
    </nav>
  );
}

export default Navigation;