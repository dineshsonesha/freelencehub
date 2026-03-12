import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import { createTheme, ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

const ThemeContext =
  (import.meta.hot?.data?.ThemeContext) ?? createContext();
if (import.meta.hot) {
  import.meta.hot.data.ThemeContext = ThemeContext;
}

export const useAppTheme = () => useContext(ThemeContext);

const getTheme = (mode) =>
  createTheme({
    palette: {
      mode,
      primary:    { main: mode === 'light' ? '#6366f1' : '#818cf8', light: '#a5b4fc', dark: '#4f46e5' },
      secondary:  { main: mode === 'light' ? '#8b5cf6' : '#a78bfa' },
      success:    { main: '#10b981' },
      warning:    { main: '#f59e0b' },
      error:      { main: '#f43f5e' },
      background: {
        default: mode === 'light' ? '#f8fafc' : '#0d1526',
        paper:   mode === 'light' ? '#ffffff' : '#1a2741',
      },
      text: {
        primary:   mode === 'light' ? '#0f172a' : '#f1f5f9',
        secondary: mode === 'light' ? '#64748b' : '#94a3b8',
        disabled:  mode === 'light' ? '#94a3b8' : '#475569',
      },
      divider: mode === 'light' ? '#e2e8f0' : '#243652',
      action: {
        hover:           mode === 'light' ? 'rgba(99,102,241,0.06)' : 'rgba(99,102,241,0.1)',
        selected:        mode === 'light' ? 'rgba(99,102,241,0.1)'  : 'rgba(99,102,241,0.16)',
        disabledBackground: mode === 'light' ? '#e2e8f0' : '#1a2741',
      },
    },
    typography: {
      fontFamily: '"Inter", "Plus Jakarta Sans", "Roboto", sans-serif',
      h4: { fontWeight: 800, letterSpacing: '-0.03em' },
      h5: { fontWeight: 700, letterSpacing: '-0.025em' },
      h6: { fontWeight: 700, letterSpacing: '-0.02em' },
      subtitle1: { fontWeight: 600 },
      subtitle2: { fontWeight: 600 },
      body1:     { fontSize: '0.9375rem' },
      body2:     { fontSize: '0.875rem' },
      caption:   { fontSize: '0.75rem', letterSpacing: '0.01em' },
      button:    { fontWeight: 600, letterSpacing: '0' },
    },
    shape: { borderRadius: 12 },
    shadows: [
      'none',
      mode === 'dark'
        ? '0 1px 4px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.05)'
        : '0 1px 3px rgba(0,0,0,0.08),0 1px 2px rgba(0,0,0,0.04)',
      mode === 'dark'
        ? '0 4px 12px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.05)'
        : '0 4px 12px rgba(0,0,0,0.08)',
      mode === 'dark'
        ? '0 8px 20px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.05)'
        : '0 8px 20px rgba(0,0,0,0.1)',
      ...Array(21).fill(mode === 'dark' ? '0 16px 40px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.05)' : '0 16px 40px rgba(0,0,0,0.12)'),
    ],
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 600,
            borderRadius: 8,
            transition: 'all 0.15s ease',
          },
          contained: {
            boxShadow: 'none',
            '&:hover': { boxShadow: '0 4px 12px rgba(99,102,241,0.35)', transform: 'translateY(-1px)' },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            border: `1px solid ${mode === 'light' ? '#e2e8f0' : '#2e4467'}`,
            boxShadow:
              mode === 'light'
                ? '0 1px 4px rgba(0,0,0,0.06)'
                : '0 2px 8px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.05)',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: { borderRadius: 12 },
          elevation1: {
            boxShadow: mode === 'dark'
              ? '0 1px 3px rgba(0,0,0,0.4)'
              : '0 1px 3px rgba(0,0,0,0.08)',
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            border: 'none',
            backgroundImage: 'none',
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            boxShadow: 'none',
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            transition: 'all 0.15s ease',
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { fontWeight: 600 },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            fontSize: '0.75rem',
            fontWeight: 500,
            padding: '6px 10px',
            borderRadius: 6,
            backgroundColor: mode === 'dark' ? '#0a1525' : '#1e293b',
          },
          arrow: {
            color: mode === 'dark' ? '#0a1525' : '#1e293b',
          },
        },
      },
      MuiDivider: {
        styleOverrides: {
          root: { borderColor: mode === 'dark' ? '#243652' : '#e2e8f0' },
        },
      },
      MuiInputBase: {
        styleOverrides: {
          root: {
            fontSize: '0.875rem',
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: mode === 'dark' ? '#2e4467' : '#e2e8f0',
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: mode === 'dark' ? '#3d5a80' : '#94a3b8',
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: mode === 'dark' ? '#6366f1' : '#6366f1',
            },
          },
        },
      },
      MuiBadge: {
        styleOverrides: {
          badge: { fontWeight: 700, fontSize: '0.65rem' },
        },
      },
      MuiAvatar: {
        styleOverrides: {
          root: { fontWeight: 700 },
        },
      },
      MuiTableHead: {
        styleOverrides: {
          root: {
            '& .MuiTableCell-head': {
              fontWeight: 700,
              fontSize: '0.72rem',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: mode === 'dark' ? '#4d6480' : '#94a3b8',
              backgroundColor: mode === 'dark' ? '#0f1d32' : '#f8fafc',
            },
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            borderBottomColor: mode === 'dark' ? '#243652' : '#f1f5f9',
          },
        },
      },
    },
  });

export const ThemeProvider = ({ children }) => {
  const [mode, setMode] = useState(() => {
    const saved = localStorage.getItem('theme') || 'dark';
    // Apply immediately on init so there's no flash
    document.documentElement.classList.toggle('dark', saved === 'dark');
    return saved;
  });

  // Counter — incremented by ForceLight on auth pages, decremented on unmount.
  // When > 0 the dark class must NOT be applied regardless of user preference.
  const [forceLightCount, setForceLightCount] = useState(0);
  const pushForceLight = () => setForceLightCount(n => n + 1);
  const popForceLight  = () => setForceLightCount(n => Math.max(0, n - 1));

  const effectiveMode = forceLightCount > 0 ? 'light' : mode;

  // Keep HTML class in sync whenever effective mode changes
  useEffect(() => {
    document.documentElement.classList.toggle('dark', effectiveMode === 'dark');
  }, [effectiveMode]);

  const toggleTheme = () => {
    const next = mode === 'light' ? 'dark' : 'light';
    setMode(next);
    localStorage.setItem('theme', next);
  };

  const theme = useMemo(() => getTheme(effectiveMode), [effectiveMode]);

  return (
    <ThemeContext.Provider value={{ mode: effectiveMode, toggleTheme, pushForceLight, popForceLight }}>
      <MuiThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
};
