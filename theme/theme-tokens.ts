export const themeTokens = {
  colors: {
    primary: '#F2A7C3',
    primaryDark: '#FF6EB4',
    secondary: '#C45B8A',
    background: '#2D2040',
    backgroundLight: '#1A1030',
    text: '#ffffff',
    textMuted: 'rgba(255, 255, 255, 0.7)',
    textWeak: 'rgba(255, 255, 255, 0.5)',
    border: 'rgba(255, 255, 255, 0.1)',
    borderLight: 'rgba(255, 255, 255, 0.05)',
    accent: '#E8A8C8',
    success: '#10b981',
    error: '#ef4444',
    warning: '#f59e0b',
  },
  typography: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif',
  },
  spacing: {
    xs: '4px', sm: '8px', md: '16px', lg: '24px', xl: '32px', '2xl': '48px',
  },
  radius: {
    sm: '4px', md: '8px', lg: '12px', xl: '16px', full: '9999px',
  },
};

export type ThemeTokens = typeof themeTokens;
