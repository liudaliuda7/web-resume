'use client';

import { createTheme } from '@mui/material/styles';
import { tokens } from './tokens';

export const muiTheme = createTheme({
  palette: {
    primary: {
      main: tokens.colors.primary.main,
      light: tokens.colors.primary.light,
      dark: tokens.colors.primary.dark,
    },
    secondary: {
      main: tokens.colors.secondary.main,
      light: tokens.colors.secondary.light,
      dark: tokens.colors.secondary.dark,
    },
    error: { main: tokens.colors.error },
    warning: { main: tokens.colors.warning },
    success: { main: tokens.colors.success },
  },
  shape: {
    borderRadius: tokens.borderRadius.md,
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: tokens.borderRadius.md,
          fontWeight: 500,
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        size: 'small',
        variant: 'outlined',
      },
    },
    MuiAccordion: {
      styleOverrides: {
        root: {
          borderRadius: `${tokens.borderRadius.lg}px !important`,
          '&:before': { display: 'none' },
          boxShadow: tokens.shadows.sm,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: tokens.borderRadius.lg,
        },
      },
    },
  },
});
