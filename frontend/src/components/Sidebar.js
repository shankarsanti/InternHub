import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import WorkIcon from '@mui/icons-material/Work';
import DescriptionIcon from '@mui/icons-material/Description';
import BarChartIcon from '@mui/icons-material/BarChart';
import CampaignIcon from '@mui/icons-material/Campaign';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import PersonIcon from '@mui/icons-material/Person';
import HomeIcon from '@mui/icons-material/Home';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import SearchIcon from '@mui/icons-material/Search';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import EventNoteIcon from '@mui/icons-material/EventNote';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import AssessmentIcon from '@mui/icons-material/Assessment';
import StarIcon from '@mui/icons-material/Star';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import SchoolIcon from '@mui/icons-material/School';
import ChatIcon from '@mui/icons-material/Chat';
import LogoutIcon from '@mui/icons-material/Logout';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import { useThemeMode } from '../context/ThemeContext';
import '../styles/sidebar.css';

const NAV_ITEMS = {
  admin: [
    { path: '/admin-dashboard', icon: DashboardIcon, label: 'Dashboard' },
    { path: '/admin/users', icon: PeopleIcon, label: 'Users' },
    { path: '/admin/internships', icon: WorkIcon, label: 'Internships' },
    { path: '/admin/applications', icon: DescriptionIcon, label: 'Applications' },
    { path: '/admin/reports', icon: BarChartIcon, label: 'Reports' },
    { path: '/admin/announcements', icon: CampaignIcon, label: 'Announcements' },
    { path: '/system-flow', icon: AccountTreeIcon, label: 'System Flow' },
    { path: '/profile', icon: PersonIcon, label: 'Profile' },
  ],
  company: [
    { path: '/company-dashboard', icon: DashboardIcon, label: 'Dashboard' },
    { path: '/company-home', icon: HomeIcon, label: 'Overview' },
    { path: '/internships/create', icon: AddCircleIcon, label: 'Post Internship' },
    { path: '/internships', icon: WorkIcon, label: 'Internships' },
    { path: '/company-applications', icon: DescriptionIcon, label: 'Applications' },
    { path: '/interviews', icon: EventNoteIcon, label: 'Interviews' },
    { path: '/company-attendance', icon: CalendarMonthIcon, label: 'Attendance' },
    { path: '/company-performance', icon: StarIcon, label: 'Performance' },
    { path: '/company-tasks', icon: TaskAltIcon, label: 'Tasks' },
    { path: '/announcements', icon: CampaignIcon, label: 'Announcements' },
    { path: '/reports', icon: BarChartIcon, label: 'Reports' },
    { path: '/chat', icon: ChatIcon, label: 'Chat', badge: 2 },
    { path: '/profile', icon: PersonIcon, label: 'Profile' },
  ],
  student: [
    { path: '/dashboard', icon: DashboardIcon, label: 'Dashboard' },
    { path: '/internships', icon: SearchIcon, label: 'Browse' },
    { path: '/resume-analyzer', icon: SmartToyIcon, label: 'AI Resume' },
    { path: '/my-applications', icon: DescriptionIcon, label: 'Applications' },
    { path: '/interviews', icon: EventNoteIcon, label: 'Interviews' },
    { path: '/attendance', icon: CalendarMonthIcon, label: 'Attendance' },
    { path: '/assessment', icon: AssessmentIcon, label: 'Assessment' },
    { path: '/my-performance', icon: StarIcon, label: 'Performance' },
    { path: '/tasks', icon: TaskAltIcon, label: 'Tasks' },
    { path: '/certificate', icon: EmojiEventsIcon, label: 'Certificate' },
    { path: '/student-hub', icon: SchoolIcon, label: 'Student Hub' },
    { path: '/announcements', icon: CampaignIcon, label: 'Announcements' },
    { path: '/reports', icon: BarChartIcon, label: 'Reports' },
    { path: '/chat', icon: ChatIcon, label: 'Chat', badge: 3 },
    { path: '/profile', icon: PersonIcon, label: 'Profile' },
  ],
};

const ROLE_COLORS = {
  admin: { primary: '#EF4444', gradient: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)' },
  company: { primary: '#22C55E', gradient: 'linear-gradient(135deg, #22C55E 0%, #16A34A 100%)' },
  student: { primary: '#6366F1', gradient: 'linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)' },
};

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const { mode, toggleTheme } = useThemeMode();

  if (!user) return null;

  const items = NAV_ITEMS[user.role] || [];
  const roleTheme = ROLE_COLORS[user.role] || ROLE_COLORS.student;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <motion.aside
      className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''}`}
      initial={{ x: -16, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      {/* Collapse Toggle */}
      <button
        type="button"
        className="sidebar-toggle"
        onClick={() => setCollapsed(!collapsed)}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRightIcon fontSize="small" /> : <ChevronLeftIcon fontSize="small" />}
      </button>

      {/* User Profile Section */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            className="sidebar-user"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div
              className="sidebar-avatar"
              style={{ background: roleTheme.gradient }}
            >
              {user.fullName?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user.fullName}</div>
              <div
                className="sidebar-user-role"
                style={{ color: roleTheme.primary }}
              >
                {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation Items */}
      <nav className="sidebar-nav">
        {items.map((item, index) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <motion.button
              key={item.path}
              type="button"
              className={`sidebar-item ${isActive ? 'sidebar-item-active' : ''}`}
              onClick={() => navigate(item.path)}
              title={collapsed ? item.label : ''}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.03 * index, duration: 0.25 }}
              whileHover={{ x: collapsed ? 0 : 4 }}
              whileTap={{ scale: 0.98 }}
            >
              {/* Active Indicator */}
              {isActive && (
                <motion.div
                  className="sidebar-active-indicator"
                  layoutId="sidebar-indicator"
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}
              <span className="sidebar-item-icon">
                <Icon fontSize="small" style={isActive ? { color: '#6366F1' } : {}} />
              </span>
              {!collapsed && (
                <span className="sidebar-item-label">{item.label}</span>
              )}
              {!collapsed && item.badge && (
                <span className="sidebar-badge">{item.badge}</span>
              )}
            </motion.button>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="sidebar-bottom">
        {/* Dark Mode Toggle */}
        <motion.button
          type="button"
          className="sidebar-item sidebar-theme-toggle"
          onClick={toggleTheme}
          title={collapsed ? (mode === 'dark' ? 'Light Mode' : 'Dark Mode') : ''}
          whileHover={{ x: collapsed ? 0 : 4 }}
          whileTap={{ scale: 0.98 }}
        >
          <span className="sidebar-item-icon">
            {mode === 'dark' ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}
          </span>
          {!collapsed && (
            <span className="sidebar-item-label">
              {mode === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </span>
          )}
        </motion.button>

        {/* Logout */}
        <motion.button
          type="button"
          className="sidebar-logout"
          onClick={handleLogout}
          title={collapsed ? 'Logout' : ''}
          whileHover={{ x: collapsed ? 0 : 4 }}
          whileTap={{ scale: 0.98 }}
        >
          <span className="sidebar-item-icon">
            <LogoutIcon fontSize="small" />
          </span>
          {!collapsed && <span className="sidebar-item-label">Logout</span>}
        </motion.button>
      </div>
    </motion.aside>
  );
};

export default Sidebar;
