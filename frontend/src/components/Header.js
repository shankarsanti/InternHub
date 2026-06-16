import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Badge from '@mui/material/Badge';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import SearchIcon from '@mui/icons-material/Search';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';

const Header = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const getRoleColor = (role) => {
    const colors = {
      admin: '#EF4444',
      company: '#22C55E',
      student: '#6366F1',
    };
    return colors[role] || '#6366F1';
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: 'rgba(15, 23, 42, 0.92)',
        backdropFilter: 'blur(16px) saturate(1.8)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
        zIndex: 1100,
      }}
    >
      <Container maxWidth={false}>
        <Toolbar disableGutters sx={{ minHeight: { xs: 60, sm: 66 }, gap: 1.5 }}>
          {/* Brand */}
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35 }}
          >
            <Box
              component={Link}
              to="/"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                textDecoration: 'none',
                color: 'inherit',
                fontWeight: 800,
                fontSize: { xs: '1.1rem', sm: '1.3rem' },
                letterSpacing: '-0.01em',
                transition: 'transform 0.2s ease',
                '&:hover': { transform: 'scale(1.03)' },
              }}
            >
              <Box
                component="span"
                sx={{
                  fontSize: '1.5rem',
                  background: 'linear-gradient(135deg, #6366F1, #2563EB)',
                  borderRadius: '10px',
                  width: 36,
                  height: 36,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 8px rgba(99, 102, 241, 0.3)',
                }}
              >
                📚
              </Box>
              <Box component="span" sx={{ color: '#F8FAFC' }}>
                Intern
                <Box component="span" sx={{ color: '#818CF8' }}>Hub</Box>
              </Box>
            </Box>
          </motion.div>

          <Box sx={{ flexGrow: 1 }} />

          {/* Search Bar (when logged in) */}
          {user && (
            <AnimatePresence>
              {searchOpen ? (
                <motion.div
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 240, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                  style={{ overflow: 'hidden' }}
                >
                  <Box
                    component="input"
                    type="text"
                    placeholder="Search..."
                    autoFocus
                    onBlur={() => setSearchOpen(false)}
                    sx={{
                      width: '100%',
                      padding: '8px 14px',
                      borderRadius: '10px',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      background: 'rgba(255, 255, 255, 0.06)',
                      color: '#F8FAFC',
                      fontSize: '0.88rem',
                      outline: 'none',
                      transition: 'border-color 0.2s',
                      '&:focus': { borderColor: '#6366F1' },
                      '&::placeholder': { color: 'rgba(255, 255, 255, 0.4)' },
                    }}
                  />
                </motion.div>
              ) : (
                <Tooltip title="Search">
                  <IconButton
                    color="inherit"
                    onClick={() => setSearchOpen(true)}
                    sx={{
                      color: 'rgba(255, 255, 255, 0.7)',
                      '&:hover': { color: '#fff', background: 'rgba(255, 255, 255, 0.06)' },
                    }}
                  >
                    <SearchIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}
            </AnimatePresence>
          )}

          {/* Notifications (when logged in) */}
          {user && (
            <Tooltip title="Notifications">
              <IconButton
                color="inherit"
                sx={{
                  color: 'rgba(255, 255, 255, 0.7)',
                  '&:hover': { color: '#fff', background: 'rgba(255, 255, 255, 0.06)' },
                }}
              >
                <Badge
                  badgeContent={3}
                  sx={{
                    '& .MuiBadge-badge': {
                      background: 'linear-gradient(135deg, #EF4444, #DC2626)',
                      color: '#fff',
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      minWidth: 18,
                      height: 18,
                    },
                  }}
                >
                  <NotificationsNoneIcon fontSize="small" />
                </Badge>
              </IconButton>
            </Tooltip>
          )}

          <ThemeToggle compact />

          {/* User Avatar (when logged in) */}
          {user && (
            <Tooltip title={`${user.fullName} (${user.role})`}>
              <Avatar
                sx={{
                  width: 34,
                  height: 34,
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  background: `linear-gradient(135deg, ${getRoleColor(user.role)}, ${getRoleColor(user.role)}CC)`,
                  cursor: 'pointer',
                  border: '2px solid rgba(255, 255, 255, 0.15)',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    borderColor: getRoleColor(user.role),
                    boxShadow: `0 0 12px ${getRoleColor(user.role)}50`,
                  },
                }}
                onClick={() => navigate('/profile')}
              >
                {user.fullName?.charAt(0).toUpperCase() || 'U'}
              </Avatar>
            </Tooltip>
          )}

          {/* Guest Navigation */}
          {!user && (
            <>
              <Box
                sx={{
                  display: { xs: 'none', md: 'flex' },
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                <Button
                  component={Link}
                  to="/"
                  color="inherit"
                  sx={{ opacity: 0.8, fontWeight: 500, '&:hover': { opacity: 1 } }}
                >
                  Home
                </Button>
                <Button
                  component={Link}
                  to="/internships"
                  color="inherit"
                  sx={{ opacity: 0.8, fontWeight: 500, '&:hover': { opacity: 1 } }}
                >
                  Internships
                </Button>
                <Button
                  variant="outlined"
                  color="inherit"
                  onClick={() => navigate('/login')}
                  sx={{
                    borderColor: 'rgba(255,255,255,0.2)',
                    borderRadius: '10px',
                    '&:hover': { borderColor: 'rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.05)' },
                  }}
                >
                  Sign In
                </Button>
                <Button
                  variant="contained"
                  onClick={() => navigate('/register')}
                  sx={{
                    background: 'linear-gradient(135deg, #6366F1, #4F46E5)',
                    borderRadius: '10px',
                    boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #818CF8, #6366F1)',
                      boxShadow: '0 6px 16px rgba(99, 102, 241, 0.4)',
                      transform: 'translateY(-1px)',
                    },
                  }}
                >
                  Sign Up
                </Button>
              </Box>

              <IconButton
                color="inherit"
                sx={{ display: { xs: 'inline-flex', md: 'none' } }}
                onClick={() => setMobileOpen((open) => !open)}
                aria-label="Toggle navigation menu"
              >
                {mobileOpen ? <CloseIcon /> : <MenuIcon />}
              </IconButton>
            </>
          )}
        </Toolbar>

        {/* Mobile Menu */}
        {!user && mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{ paddingBottom: 16, display: 'flex', flexDirection: 'column', gap: 8 }}
          >
            <Button component={Link} to="/" color="inherit" fullWidth onClick={() => setMobileOpen(false)}>
              Home
            </Button>
            <Button component={Link} to="/internships" color="inherit" fullWidth onClick={() => setMobileOpen(false)}>
              Internships
            </Button>
            <Button variant="outlined" color="inherit" fullWidth onClick={() => { setMobileOpen(false); navigate('/login'); }}>
              Sign In
            </Button>
            <Button
              variant="contained"
              fullWidth
              onClick={() => { setMobileOpen(false); navigate('/register'); }}
              sx={{ background: 'linear-gradient(135deg, #6366F1, #4F46E5)' }}
            >
              Sign Up
            </Button>
          </motion.div>
        )}
      </Container>
    </AppBar>
  );
};

export default Header;
