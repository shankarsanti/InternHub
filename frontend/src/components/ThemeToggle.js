import React from 'react';
import { motion } from 'framer-motion';
import { useThemeMode } from '../context/ThemeContext';

const ThemeToggle = ({ compact = false }) => {
  const { mode, setTheme } = useThemeMode();

  if (compact) {
    return (
      <button
        type="button"
        onClick={() => setTheme(mode === 'light' ? 'dark' : 'light')}
        className="theme-toggle theme-toggle-compact"
        aria-label={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        title={mode === 'light' ? 'Dark Mode' : 'Light Mode'}
      >
        <motion.span
          key={mode}
          className="theme-toggle-option active"
          initial={{ opacity: 0, rotate: -90 }}
          animate={{ opacity: 1, rotate: 0 }}
          transition={{ duration: 0.25 }}
        >
          <span className="theme-toggle-icon">{mode === 'light' ? '🌙' : '☀'}</span>
        </motion.span>
      </button>
    );
  }

  return (
    <div className="theme-toggle-group" role="group" aria-label="Theme mode">
      {[
        { key: 'light', icon: '☀', label: 'Light Mode' },
        { key: 'dark', icon: '🌙', label: 'Dark Mode' },
      ].map((option) => {
        const active = mode === option.key;
        return (
          <button
            key={option.key}
            type="button"
            className={`theme-toggle-segment ${active ? 'active' : ''}`}
            onClick={() => setTheme(option.key)}
            aria-pressed={active}
          >
            <span className="theme-toggle-icon">{option.icon}</span>
            <span>{option.label}</span>
            {active && (
              <motion.span
                layoutId="theme-pill"
                className="theme-toggle-pill"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
};

export default ThemeToggle;
