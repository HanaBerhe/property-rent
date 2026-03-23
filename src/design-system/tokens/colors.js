/**
 * Design System - Color Tokens
 * Centralized color palette for consistent theming
 */

const colors = {
  // Primary Brand Colors
  primary: {
    50: '#FFF8E1',
    100: '#FFECB3',
    200: '#FFE082',
    300: '#FFD54F',
    400: '#FFCA28',
    500: '#FFC107', // Main primary
    600: '#FFB300',
    700: '#FFA000',
    800: '#FF8F00',
    900: '#FF6F00',
  },

  // Secondary Colors
  secondary: {
    50: '#E3F2FD',
    100: '#BBDEFB',
    200: '#90CAF9',
    300: '#64B5F6',
    400: '#42A5F5',
    500: '#2196F3',
    600: '#1E88E5',
    700: '#1976D2',
    800: '#1565C0',
    900: '#0D47A1',
  },

  // Neutral/Gray Scale
  neutral: {
    0: '#FFFFFF',
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#EEEEEE',
    300: '#E0E0E0',
    400: '#BDBDBD',
    500: '#9E9E9E',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
    1000: '#000000',
  },

  // Semantic Colors
  success: {
    light: '#81C784',
    main: '#4CAF50',
    dark: '#388E3C',
    bg: '#E8F5E9',
  },

  error: {
    light: '#E57373',
    main: '#F44336',
    dark: '#D32F2F',
    bg: '#FFEBEE',
  },

  warning: {
    light: '#FFB74D',
    main: '#FF9800',
    dark: '#F57C00',
    bg: '#FFF3E0',
  },

  info: {
    light: '#64B5F6',
    main: '#2196F3',
    dark: '#1976D2',
    bg: '#E3F2FD',
  },

  // Surface Colors
  surface: {
    background: '#F8F9FA',
    card: '#FFFFFF',
    elevated: '#FFFFFF',
    overlay: 'rgba(0, 0, 0, 0.5)',
  },

  // Text Colors
  text: {
    primary: '#212121',
    secondary: '#757575',
    disabled: '#BDBDBD',
    inverse: '#FFFFFF',
    hint: '#9E9E9E',
  },

  // Border Colors
  border: {
    light: '#F0F0F0',
    main: '#E0E0E0',
    dark: '#BDBDBD',
  },

  // Gradient Presets
  gradients: {
    primary: ['#FFC107', '#FF9800'],
    dark: ['#263238', '#37474F'],
    hero: ['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.7)', '#000000'],
    card: ['#0F2027', '#203A43', '#2C5364'],
  },

  // Legacy Support (for backward compatibility)
  primary: '#FFC107',
  secondary: '#2196F3',
  success: '#4CAF50',
  danger: '#F44336',
  warning: '#FF9800',
  info: '#2196F3',
  white: '#FFFFFF',
  black: '#000000',
  gray: '#757575',
  lightGray: '#E0E0E0',
  dark: '#212121',
  background: '#F8F9FA',
};

export default colors;
