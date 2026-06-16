import { createTheme } from '@mui/material/styles';

export const palette = {
  primary: '#2563EB',
  secondary: '#0F172A',
  indigo: '#6366F1',
  teal: '#14B8A6',
  background: '#F8FAFC',
  card: '#FFFFFF',
  success: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',
  sidebar: '#111827',
};

export const darkPalette = {
  background: '#0F172A',
  card: '#1E293B',
  text: '#F8FAFC',
  textMuted: '#94A3B8',
  border: '#334155',
  sidebar: '#0A0F1A',
};

export const getAppTheme = (mode = 'light') =>
  createTheme({
    palette: {
      mode,
      primary: { main: palette.primary, contrastText: '#FFFFFF' },
      secondary: { main: palette.indigo, contrastText: '#FFFFFF' },
      success: { main: palette.success },
      warning: { main: palette.warning },
      error: { main: palette.error },
      info: { main: palette.teal },
      background: {
        default: mode === 'light' ? palette.background : darkPalette.background,
        paper: mode === 'light' ? palette.card : darkPalette.card,
      },
      text: {
        primary: mode === 'light' ? palette.secondary : darkPalette.text,
        secondary: mode === 'light' ? '#64748B' : darkPalette.textMuted,
      },
    },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h1: { fontWeight: 800, letterSpacing: '-0.025em' },
      h2: { fontWeight: 700, letterSpacing: '-0.02em' },
      h3: { fontWeight: 600 },
      h4: { fontWeight: 600 },
      h5: { fontWeight: 600 },
      h6: { fontWeight: 600 },
      button: { textTransform: 'none', fontWeight: 600 },
      body1: { lineHeight: 1.6 },
      body2: { lineHeight: 1.5 },
    },
    shape: { borderRadius: 12 },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            boxShadow: 'none',
            padding: '8px 20px',
            fontWeight: 600,
            transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
            '&:hover': {
              boxShadow: '0 4px 14px rgba(37, 99, 235, 0.25)',
              transform: 'translateY(-1px)',
            },
          },
          contained: {
            '&:active': { transform: 'translateY(0)' },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            boxShadow: '0 4px 24px rgba(15, 23, 42, 0.08)',
            border: mode === 'light'
              ? '1px solid rgba(226, 232, 240, 0.8)'
              : '1px solid rgba(51, 65, 85, 0.5)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            '&:hover': {
              boxShadow: '0 12px 32px rgba(15, 23, 42, 0.12)',
              transform: 'translateY(-4px)',
            },
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            boxShadow: 'none',
            backdropFilter: 'blur(16px)',
            backgroundColor: mode === 'light'
              ? 'rgba(15, 23, 42, 0.92)'
              : 'rgba(10, 15, 26, 0.95)',
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            fontWeight: 600,
            borderRadius: 8,
          },
        },
      },
    },
  });
