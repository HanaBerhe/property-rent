/**
 * Design System - Spacing Tokens
 * Consistent spacing scale for margins, padding, and gaps
 */

const spacing = {
  // Base unit: 4px
  // All spacing values are multiples of 4 for consistency
  
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  7: 28,
  8: 32,
  9: 36,
  10: 40,
  12: 48,
  14: 56,
  16: 64,
  20: 80,
  24: 96,
  28: 112,
  32: 128,

  // Semantic Spacing
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 40,
  '3xl': 48,
  '4xl': 64,

  // Component-specific spacing
  component: {
    // Padding
    padding: {
      xs: 8,
      sm: 12,
      md: 16,
      lg: 20,
      xl: 24,
    },
    
    // Margins
    margin: {
      xs: 8,
      sm: 12,
      md: 16,
      lg: 20,
      xl: 24,
    },
    
    // Gaps (for flex/grid)
    gap: {
      xs: 4,
      sm: 8,
      md: 12,
      lg: 16,
      xl: 20,
    },
    
    // Border Radius
    radius: {
      none: 0,
      xs: 4,
      sm: 8,
      md: 12,
      lg: 16,
      xl: 20,
      '2xl': 24,
      full: 9999,
    },
    
    // Icon Sizes
    icon: {
      xs: 16,
      sm: 20,
      md: 24,
      lg: 32,
      xl: 40,
      '2xl': 48,
    },
    
    // Button Heights
    button: {
      sm: 36,
      md: 44,
      lg: 56,
    },
    
    // Input Heights
    input: {
      sm: 36,
      md: 44,
      lg: 56,
    },
  },

  // Screen Padding
  screen: {
    horizontal: 20,
    vertical: 16,
    top: 60,
    bottom: 80,
  },

  // Card Spacing
  card: {
    padding: 16,
    gap: 12,
  },

  // List Item Spacing
  listItem: {
    padding: 16,
    gap: 12,
  },
};

export default spacing;
