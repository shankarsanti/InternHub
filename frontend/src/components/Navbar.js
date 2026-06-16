import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import '../styles/global.css';

const Navbar = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const getDashboardLink = () => {
    switch (user?.role) {
      case 'company': return '/company-dashboard';
      case 'admin': return '/admin-dashboard';
      default: return '/dashboard';
    }
  };

  const getRoleConfig = () => {
    switch (user?.role) {
      case 'company': return { icon: '🏢', label: 'Company', color: '#22C55E', bg: 'rgba(34,197,94,0.15)' };
      case 'admin': return { icon: '⚙️', label: 'Admin', color: '#e63946', bg: 'rgba(230,57,70,0.15)' };
      default: return { icon: '👨‍🎓', label: 'Student', color: '#3b82f6', bg: 'rgba(59,130,246,0.15)' };
    }
  };

  const roleConfig = getRoleConfig();

  return (
    <nav className={`custom-navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
      <div className="navbar-inner">
        {/* Brand */}
        <Link to="/" className="navbar-brand-custom">
          <span className="brand-icon">📋</span>
          <span className="brand-text">InternHub</span>
        </Link>

        {/* Mobile Toggle */}
        <button
          className={`navbar-toggle ${mobileOpen ? 'open' : ''}`}
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* Nav Links */}
        <div className={`navbar-links ${mobileOpen ? 'mobile-open' : ''}`}>
          {user ? (
            <>
              <div className="nav-user-info">
                <span className="nav-user-icon">{roleConfig.icon}</span>
                <span className="nav-user-name">
                  Welcome, <strong>{user.fullName?.split(' ')[0]}</strong>
                </span>
              </div>
              <span
                className="nav-role-badge"
                style={{ color: roleConfig.color, background: roleConfig.bg }}
              >
                {roleConfig.icon} {roleConfig.label}
              </span>
              <Link to={getDashboardLink()} className="nav-link-custom">
                📊 Dashboard
              </Link>
              {user.role === 'company' && (
                <Link to="/internships/create" className="nav-link-custom">
                  ➕ Post Internship
                </Link>
              )}
              {user.role === 'student' && (
                <Link to="/internships" className="nav-link-custom">
                  🔍 Browse
                </Link>
              )}
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link-custom">Sign In</Link>
              <Link to="/register" className="nav-link-custom nav-link-accent">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
