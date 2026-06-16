import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { crudService } from '../services/crudService';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import AIRecommendations from '../components/AIRecommendations';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import DescriptionIcon from '@mui/icons-material/Description';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import PersonIcon from '@mui/icons-material/Person';

import SearchIcon from '@mui/icons-material/Search';
import SchoolIcon from '@mui/icons-material/School';
import BarChartIcon from '@mui/icons-material/BarChart';
import SettingsIcon from '@mui/icons-material/Settings';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import '../styles/dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [dashboardData, setDashboardData] = useState(null);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);

  useEffect(() => {
    loadDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const response = await crudService.getDashboardData(user?.id, 'student');
      setDashboardData(response.data);
      setError('');
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleWithdrawApplication = async () => {
    if (!selectedApp) return;
    try {
      await crudService.deleteApplication(selectedApp.id);
      setSuccess('Application withdrawn successfully!');
      setShowWithdrawModal(false);
      loadDashboardData();
    } catch (err) {
      setError('Failed to withdraw application');
    }
  };

  // Loading State
  if (loading) {
    return (
      <div className="dash-container">
        <div className="dash-loading">
          <div className="dash-loading-spinner" />
          <p>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (error && !dashboardData) {
    return (
      <div className="dash-container">
        <div className="dash-alert dash-alert-error">{error}</div>
      </div>
    );
  }

  const getStatusColor = (status) => {
    const colors = { pending: '#F59E0B', accepted: '#22C55E', rejected: '#EF4444' };
    return colors[status] || '#94A3B8';
  };

  const getStatusBg = (status) => {
    const bgs = {
      pending: 'rgba(245, 158, 11, 0.1)',
      accepted: 'rgba(34, 197, 94, 0.1)',
      rejected: 'rgba(239, 68, 68, 0.1)',
    };
    return bgs[status] || 'rgba(148, 163, 184, 0.1)';
  };

  const stats = dashboardData?.stats || {};
  const applications = dashboardData?.applications || [];

  const statCards = [
    {
      label: 'Total Applications',
      value: stats.totalApplications || 0,
      icon: DescriptionIcon,
      gradient: 'linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)',
      shadow: 'rgba(99, 102, 241, 0.3)',
    },
    {
      label: 'Pending',
      value: stats.pending || 0,
      icon: HourglassEmptyIcon,
      gradient: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
      shadow: 'rgba(245, 158, 11, 0.3)',
    },
    {
      label: 'Accepted',
      value: stats.accepted || 0,
      icon: CheckCircleIcon,
      gradient: 'linear-gradient(135deg, #22C55E 0%, #16A34A 100%)',
      shadow: 'rgba(34, 197, 94, 0.3)',
    },
    {
      label: 'Rejected',
      value: stats.rejected || 0,
      icon: CancelIcon,
      gradient: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
      shadow: 'rgba(239, 68, 68, 0.3)',
    },
  ];

  const quickActions = [
    { icon: SearchIcon, label: 'Browse Internships', path: '/internships', color: '#6366F1' },
    { icon: DescriptionIcon, label: 'My Applications', path: '/my-applications', color: '#2563EB' },
    { icon: SchoolIcon, label: 'Student Hub', path: '/student-hub', color: '#14B8A6' },
    { icon: BarChartIcon, label: 'Reports', path: '/reports', color: '#F59E0B' },
    { icon: PersonIcon, label: 'Profile', path: '/profile', color: '#22C55E' },
    { icon: SettingsIcon, label: 'Settings', path: '/profile', color: '#64748B' },
  ];

  const getInitials = (name) => {
    if (!name) return 'ST';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <div className="dash-container">
      {/* Alerts */}
      {error && (
        <motion.div
          className="dash-alert dash-alert-error"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {error}
          <button className="dash-alert-close" onClick={() => setError('')}>×</button>
        </motion.div>
      )}
      {success && (
        <motion.div
          className="dash-alert dash-alert-success"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {success}
          <button className="dash-alert-close" onClick={() => setSuccess('')}>×</button>
        </motion.div>
      )}

      {/* Welcome Banner */}
      <motion.div
        className="dash-welcome"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="dash-welcome-bg" />
        <div className="dash-welcome-content">
          <div className="dash-welcome-left">
            <div className="dash-welcome-avatar" style={{ background: 'linear-gradient(135deg, #6366F1, #4F46E5)' }}>
              {getInitials(user?.fullName)}
            </div>
            <div className="dash-welcome-info">
              <h1 className="dash-welcome-name">
                Welcome back, {user?.fullName?.split(' ')[0]} 👋
              </h1>
              <p className="dash-welcome-meta">
                <span>{user?.major || 'Student'}</span>
                <span className="dash-welcome-divider">•</span>
                <span>{user?.university || 'University'}</span>
              </p>
              <div className="dash-welcome-status">
                <TrendingUpIcon style={{ fontSize: 16 }} />
                <span>
                  {stats.accepted > 0
                    ? `${stats.accepted} accepted offer${stats.accepted > 1 ? 's' : ''}`
                    : 'Start applying to internships!'
                  }
                </span>
              </div>
            </div>
          </div>
          <div className="dash-welcome-actions">
            <button className="dash-btn-primary" onClick={() => navigate('/internships')}>
              <SearchIcon style={{ fontSize: 18 }} />
              Browse Internships
            </button>
            <button className="dash-btn-outline" onClick={() => navigate('/profile')}>
              Edit Profile
            </button>
          </div>
        </div>
      </motion.div>

      {/* Stats Cards Grid */}
      <div className="dash-stats-grid">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              className="dash-stat-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.08, duration: 0.4 }}
              whileHover={{ y: -6, boxShadow: `0 16px 40px ${card.shadow}` }}
            >
              <div className="dash-stat-icon" style={{ background: card.gradient }}>
                <Icon style={{ color: '#fff', fontSize: 22 }} />
              </div>
              <div className="dash-stat-info">
                <motion.span
                  className="dash-stat-value"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                >
                  {card.value}
                </motion.span>
                <span className="dash-stat-label">{card.label}</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Main Content: AI Recommendations + Recent Applications */}
      <div className="dash-main-grid">
        {/* AI Recommendations */}
        <motion.div
          className="dash-section"
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          <AIRecommendations />
        </motion.div>

        {/* Recent Applications */}
        <motion.div
          className="dash-section dash-applications-section"
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.35, duration: 0.4 }}
        >
          <div className="dash-section-header">
            <h3 className="dash-section-title">
              <DescriptionIcon style={{ fontSize: 20, color: '#6366F1' }} />
              Recent Applications
            </h3>
            {applications.length > 0 && (
              <button
                className="dash-link-btn"
                onClick={() => navigate('/my-applications')}
              >
                View All
                <ArrowForwardIcon style={{ fontSize: 16 }} />
              </button>
            )}
          </div>

          {applications.length > 0 ? (
            <div className="dash-app-list">
              {applications.slice(0, 5).map((app, index) => (
                <motion.div
                  key={app.id}
                  className="dash-app-item"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.06 }}
                  whileHover={{ x: 4 }}
                >
                  <div className="dash-app-info">
                    <h4 className="dash-app-title">{app.internshipTitle}</h4>
                    <p className="dash-app-company">{app.company}</p>
                    <span className="dash-app-date">{app.appliedDate}</span>
                  </div>
                  <div className="dash-app-right">
                    <span
                      className="dash-app-status"
                      style={{
                        color: getStatusColor(app.status),
                        background: getStatusBg(app.status),
                      }}
                    >
                      {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                    </span>
                    {app.status === 'pending' && (
                      <button
                        className="dash-app-withdraw"
                        onClick={() => {
                          setSelectedApp(app);
                          setShowWithdrawModal(true);
                        }}
                      >
                        Withdraw
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="dash-empty-state">
              <RocketLaunchIcon style={{ fontSize: 48, color: '#CBD5E1' }} />
              <p>No applications yet. Start your journey!</p>
              <button className="dash-btn-primary" onClick={() => navigate('/internships')}>
                <SearchIcon style={{ fontSize: 18 }} />
                Explore Internships
              </button>
            </div>
          )}
        </motion.div>
      </div>

      {/* Quick Actions Grid */}
      <motion.div
        className="dash-quick-section"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.4 }}
      >
        <h3 className="dash-section-title" style={{ marginBottom: 16 }}>
          ⚡ Quick Actions
        </h3>
        <div className="dash-quick-grid">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <motion.button
                key={action.label}
                className="dash-quick-btn"
                onClick={() => navigate(action.path)}
                whileHover={{ y: -4, boxShadow: `0 8px 24px ${action.color}20` }}
                whileTap={{ scale: 0.97 }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55 + index * 0.05 }}
              >
                <div
                  className="dash-quick-icon"
                  style={{ background: `${action.color}15`, color: action.color }}
                >
                  <Icon style={{ fontSize: 22 }} />
                </div>
                <span className="dash-quick-label">{action.label}</span>
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* Withdraw Modal */}
      {showWithdrawModal && (
        <div className="dash-modal-overlay" onClick={() => setShowWithdrawModal(false)}>
          <motion.div
            className="dash-modal"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="dash-modal-title">Withdraw Application</h3>
            <p className="dash-modal-text">
              Are you sure you want to withdraw your application for{' '}
              <strong>{selectedApp?.internshipTitle}</strong> at {selectedApp?.company}?
              This action cannot be undone.
            </p>
            <div className="dash-modal-actions">
              <button
                className="dash-btn-outline"
                onClick={() => setShowWithdrawModal(false)}
              >
                Cancel
              </button>
              <button
                className="dash-btn-danger"
                onClick={handleWithdrawApplication}
              >
                Withdraw
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
