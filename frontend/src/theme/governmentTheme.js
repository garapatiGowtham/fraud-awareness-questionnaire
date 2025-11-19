/**
 * Government-Grade Professional Theme Configuration
 * For Bank Counter Kiosk - Fraud Screening Interface
 * 
 * Design Philosophy:
 * - Professional, trustworthy, and serious
 * - High contrast for accessibility
 * - Clean, flat design with minimal decoration
 * - Navy blue/grey/white color palette
 * - No flashy gradients or neon colors
 */

export const governmentTheme = {
  // Color Palette - Professional Government Grade
  colors: {
    // Primary - Navy Blue (Trust & Authority) - OFFICIAL KIOSK VERSION
    primary: {
      main: '#1e40af',        // Professional navy blue
      dark: '#1e3a8a',        // Darker navy for emphasis
      light: '#3b82f6',       // Lighter blue for hover states
      subtle: '#eff6ff',      // Very light blue for backgrounds
    },
    
    // Secondary - Grey Scale
    grey: {
      50: '#f8fafc',          // Almost white
      100: '#f1f5f9',         // Very light grey
      200: '#e2e8f0',         // Light grey
      300: '#cbd5e1',         // Medium light grey
      400: '#94a3b8',         // Medium grey
      500: '#64748b',         // Base grey
      600: '#475569',         // Dark grey
      700: '#334155',         // Darker grey
      800: '#1e293b',         // Very dark grey
      900: '#0f172a',         // Almost black
    },
    
    // Status Colors - Professional & Muted - OFFICIAL TELLER KIOSK
    status: {
      success: '#16a34a',     // Government green (less vibrant)
      warning: '#ca8a04',     // Government amber (muted)
      danger: '#dc2626',      // Government red (serious)
      info: '#0369a1',        // Government blue (trustworthy)
    },
    
    // Text Colors - High Contrast
    text: {
      primary: '#0f172a',     // Almost black
      secondary: '#475569',   // Dark grey
      tertiary: '#64748b',    // Medium grey
      inverse: '#ffffff',     // White for dark backgrounds
      accent: '#1e3a8a',      // Navy blue for emphasis
    },
    
    // Background Colors
    background: {
      white: '#ffffff',
      light: '#f8fafc',
      grey: '#f1f5f9',
      dark: '#1e293b',
      darkest: '#0f172a',
    },
    
    // Border Colors
    border: {
      light: '#e2e8f0',
      medium: '#cbd5e1',
      dark: '#94a3b8',
    },
  },
  
  // Typography - Professional & Readable
  typography: {
    fontFamily: {
      primary: "'Inter', 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif",
      secondary: "'Roboto', 'Inter', sans-serif",
      telugu: "'Noto Sans Telugu', 'Ramabhadra', sans-serif",
      mono: "'Roboto Mono', 'Courier New', monospace",
    },
    
    fontSize: {
      xs: '0.75rem',      // 12px
      sm: '0.875rem',     // 14px
      base: '1rem',       // 16px
      lg: '1.125rem',     // 18px
      xl: '1.25rem',      // 20px
      '2xl': '1.5rem',    // 24px
      '3xl': '1.875rem',  // 30px
      '4xl': '2.25rem',   // 36px
      '5xl': '3rem',      // 48px
    },
    
    fontWeight: {
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
      extrabold: 800,
    },
    
    lineHeight: {
      tight: 1.25,
      normal: 1.5,
      relaxed: 1.75,
    },
  },
  
  // Spacing - Consistent & Predictable
  spacing: {
    xs: '0.25rem',    // 4px
    sm: '0.5rem',     // 8px
    md: '1rem',       // 16px
    lg: '1.5rem',     // 24px
    xl: '2rem',       // 32px
    '2xl': '3rem',    // 48px
    '3xl': '4rem',    // 64px
  },
  
  // Border Radius - Subtle & Professional
  borderRadius: {
    none: '0',
    sm: '0.25rem',    // 4px
    md: '0.5rem',     // 8px
    lg: '0.75rem',    // 12px
    xl: '1rem',       // 16px
    full: '9999px',   // Circular
  },
  
  // Shadows - Minimal & Subtle
  shadows: {
    none: 'none',
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  },
  
  // Transitions - Smooth but Fast
  transitions: {
    fast: '150ms ease-in-out',
    base: '200ms ease-in-out',
    slow: '300ms ease-in-out',
  },
  
  // Component Specific Settings
  components: {
    // Official Header Bar
    headerBar: {
      height: '4rem',
      background: '#0f172a',
      color: '#ffffff',
      borderBottom: '3px solid #1e3a8a',
    },
    
    // Buttons
    button: {
      height: {
        sm: '2.5rem',
        md: '3rem',
        lg: '3.5rem',
      },
      padding: {
        sm: '0.5rem 1rem',
        md: '0.75rem 1.5rem',
        lg: '1rem 2rem',
      },
    },
    
    // Cards
    card: {
      background: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: '0.75rem',
      padding: '2rem',
      shadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    },
    
    // Input Fields
    input: {
      height: '3rem',
      padding: '0.75rem 1rem',
      border: '1px solid #cbd5e1',
      borderRadius: '0.5rem',
      focusBorder: '#1e3a8a',
    },
  },
  
  // Accessibility
  accessibility: {
    // Minimum touch target size (WCAG 2.1 Level AAA)
    minTouchTarget: '44px',
    
    // Focus visible styles
    focusRing: {
      color: '#1e3a8a',
      width: '3px',
      offset: '2px',
    },
    
    // High contrast mode adjustments
    highContrast: {
      enabled: false, // Can be toggled by user
      borderWidth: '2px',
      fontWeight: 600,
    },
  },
};

export default governmentTheme;
