/**
 * Design System - Typography Tokens
 * Font scales, weights, and text styles
 */

import { Platform } from 'react-native';

const typography = {
  // Font Families
  fontFamily: {
    regular: Platform.select({
      ios: 'System',
      android: 'Roboto',
      default: 'System',
    }),
    medium: Platform.select({
      ios: 'System',
      android: 'Roboto-Medium',
      default: 'System',
    }),
    bold: Platform.select({
      ios: 'System',
      android: 'Roboto-Bold',
      default: 'System',
    }),
    mono: Platform.select({
      ios: 'Courier',
      android: 'monospace',
      default: 'monospace',
    }),
  },

  // Font Weights
  fontWeight: {
    light: '300',
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
  },

  // Font Sizes (Type Scale)
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 28,
    '4xl': 32,
    '5xl': 36,
    '6xl': 48,
    '7xl': 64,
  },

  // Line Heights
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
    loose: 2,
  },

  // Letter Spacing
  letterSpacing: {
    tighter: -0.5,
    tight: -0.25,
    normal: 0,
    wide: 0.5,
    wider: 1,
    widest: 1.5,
  },

  // Predefined Text Styles
  styles: {
    // Display Styles
    display1: {
      fontSize: 64,
      fontWeight: '800',
      lineHeight: 72,
      letterSpacing: -0.5,
    },
    display2: {
      fontSize: 48,
      fontWeight: '800',
      lineHeight: 56,
      letterSpacing: -0.5,
    },

    // Heading Styles
    h1: {
      fontSize: 36,
      fontWeight: '700',
      lineHeight: 44,
      letterSpacing: 0,
    },
    h2: {
      fontSize: 32,
      fontWeight: '700',
      lineHeight: 40,
      letterSpacing: 0,
    },
    h3: {
      fontSize: 28,
      fontWeight: '600',
      lineHeight: 36,
      letterSpacing: 0,
    },
    h4: {
      fontSize: 24,
      fontWeight: '600',
      lineHeight: 32,
      letterSpacing: 0,
    },
    h5: {
      fontSize: 20,
      fontWeight: '600',
      lineHeight: 28,
      letterSpacing: 0,
    },
    h6: {
      fontSize: 18,
      fontWeight: '600',
      lineHeight: 24,
      letterSpacing: 0,
    },

    // Body Styles
    bodyLarge: {
      fontSize: 18,
      fontWeight: '400',
      lineHeight: 28,
      letterSpacing: 0,
    },
    body: {
      fontSize: 16,
      fontWeight: '400',
      lineHeight: 24,
      letterSpacing: 0,
    },
    bodySmall: {
      fontSize: 14,
      fontWeight: '400',
      lineHeight: 20,
      letterSpacing: 0,
    },

    // Label Styles
    label: {
      fontSize: 14,
      fontWeight: '600',
      lineHeight: 20,
      letterSpacing: 0.5,
    },
    labelSmall: {
      fontSize: 12,
      fontWeight: '600',
      lineHeight: 16,
      letterSpacing: 0.5,
    },

    // Caption Styles
    caption: {
      fontSize: 12,
      fontWeight: '400',
      lineHeight: 16,
      letterSpacing: 0,
    },
    captionSmall: {
      fontSize: 10,
      fontWeight: '400',
      lineHeight: 14,
      letterSpacing: 0,
    },

    // Button Styles
    buttonLarge: {
      fontSize: 18,
      fontWeight: '700',
      lineHeight: 24,
      letterSpacing: 0.5,
    },
    button: {
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 24,
      letterSpacing: 0.5,
    },
    buttonSmall: {
      fontSize: 14,
      fontWeight: '600',
      lineHeight: 20,
      letterSpacing: 0.5,
    },

    // Overline Style
    overline: {
      fontSize: 12,
      fontWeight: '600',
      lineHeight: 16,
      letterSpacing: 1.5,
      textTransform: 'uppercase',
    },
  },
};

export default typography;
