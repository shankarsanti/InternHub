import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer-compact">
      {/* Main Row */}
      <div className="footer-inner">
        {/* Brand + Tagline */}
        <div className="fc-brand">
          <span className="fc-logo">📋 InternHub</span>
          <span className="fc-tagline">Connecting Students & Companies</span>
        </div>

        {/* Links — 3 groups inline */}
        <nav className="fc-links">
          <div className="fc-group">
            <span className="fc-group-label">Platform</span>
            <div className="fc-group-items">
              <Link to="/">Home</Link>
              <Link to="/internships">Internships</Link>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </div>
          </div>
          <div className="fc-group">
            <span className="fc-group-label">Students</span>
            <div className="fc-group-items">
              <Link to="/my-applications">Applications</Link>
              <Link to="/announcements">News</Link>
              <Link to="/resume-analyzer">AI Resume</Link>
              <Link to="/assessment">Assessment</Link>
            </div>
          </div>
          <div className="fc-group">
            <span className="fc-group-label">Companies</span>
            <div className="fc-group-items">
              <Link to="/internships/create">Post Job</Link>
              <Link to="/company-dashboard">Dashboard</Link>
              <Link to="/company-applications">Applicants</Link>
              <Link to="/admin-dashboard">Analytics</Link>
            </div>
          </div>
        </nav>

        {/* Social Icons */}
        <div className="fc-socials">
          <a href="#facebook" className="fc-social" title="Facebook">📘</a>
          <a href="#twitter" className="fc-social" title="Twitter">𝕏</a>
          <a href="#linkedin" className="fc-social" title="LinkedIn">💼</a>
          <a href="#github" className="fc-social" title="GitHub">🐙</a>
        </div>
      </div>

      {/* Bottom Strip */}
      <div className="fc-bottom">
        <span>© {currentYear} <strong>InternHub</strong> — All rights reserved</span>
        <span className="fc-bottom-links">
          <Link to="/">Privacy</Link>
          <span className="fc-dot">·</span>
          <Link to="/">Terms</Link>
          <span className="fc-dot">·</span>
          <Link to="/">Contact</Link>
        </span>
      </div>
    </footer>
  );
};

export default Footer;
