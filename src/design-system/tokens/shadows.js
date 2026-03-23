/**
 * Design System - Shadow Tokens
 * Elevation system for depth and hierarchy
 */

import { Platform } from 'react-native';

const shadows = {
  // Shadow Levels (Material Design inspired)
  none: Platform.select({
    ios: {
      shadowColor: 'transparent',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
    },
    android: {
      elevation: 0,
    },
    web: {
      boxShadow: 'none',
    },
  }),

  sm: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
    },
    android: {
      elevation: 2,
    },
    web: {
      boxShadow: '0px 1px 2px rgba(0, 0, 0, 0.05)',
    },
  }),

  md: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    android: {
      elevation: 4,
    },
    web: {
      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
    },
  }),

  lg: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
    },
    android: {
      elevation: 8,
    },
    web: {
      boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.15)',
    },
  }),

  xl: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
    },
    android: {
      elevation: 12,
    },
    web: {
      boxShadow: '0px 8px 16px rgba(0, 0, 0, 0.2)',
    },
  }),

  '2xl': Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.25,
      shadowRadius: 24,
    },
    android: {
      elevation: 16,
    },
    web: {
      boxShadow: '0px 12px 24px rgba(0, 0, 0, 0.25)',
    },
  }),

  // Colored Shadows (for emphasis)
  primary: Platform.select({
    ios: {
      shadowColor: '#FFC107',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 12,
    },
    android: {
      elevation: 8,
    },
    web: {
      boxShadow: '0px 4px 12px rgba(255, 193, 7, 0.3)',
    },
  }),

  success: Platform.select({
    ios: {
      shadowColor: '#4CAF50',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 12,
    },
    android: {
      elevation: 8,
    },
    web: {
      boxShadow: '0px 4px 12px rgba(76, 175, 80, 0.3)',
    },
  }),

  error: Platform.select({
    ios: {
      shadowColor: '#F44336',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 12,
    },
    android: {
      elevation: 8,
    },
    web: {
      boxShadow: '0px 4px 12px rgba(244, 67, 54, 0.3)',
    },
  }),

  // Inner Shadow (for inputs)
  inner: Platform.select({
    web: {
      boxShadow: 'inset 0px 2px 4px rgba(0, 0, 0, 0.06)',
    },
    default: {},
  }),
};

export default shadows;
