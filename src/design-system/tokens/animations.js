/**
 * Design System - Animation Tokens
 * Consistent animation durations and easing functions
 */

const animations = {
  // Duration (in milliseconds)
  duration: {
    instant: 0,
    fast: 150,
    normal: 250,
    slow: 350,
    slower: 500,
    slowest: 800,
  },

  // Easing Functions
  easing: {
    // Standard easing
    standard: 'cubic-bezier(0.4, 0.0, 0.2, 1)',
    
    // Deceleration (ease-out)
    decelerate: 'cubic-bezier(0.0, 0.0, 0.2, 1)',
    
    // Acceleration (ease-in)
    accelerate: 'cubic-bezier(0.4, 0.0, 1, 1)',
    
    // Sharp (for entering/exiting)
    sharp: 'cubic-bezier(0.4, 0.0, 0.6, 1)',
    
    // Bounce
    bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    
    // Linear
    linear: 'linear',
  },

  // Preset Animations
  presets: {
    // Fade animations
    fadeIn: {
      duration: 250,
      easing: 'ease-out',
      from: { opacity: 0 },
      to: { opacity: 1 },
    },
    fadeOut: {
      duration: 250,
      easing: 'ease-in',
      from: { opacity: 1 },
      to: { opacity: 0 },
    },

    // Slide animations
    slideInUp: {
      duration: 350,
      easing: 'ease-out',
      from: { transform: [{ translateY: 50 }], opacity: 0 },
      to: { transform: [{ translateY: 0 }], opacity: 1 },
    },
    slideInDown: {
      duration: 350,
      easing: 'ease-out',
      from: { transform: [{ translateY: -50 }], opacity: 0 },
      to: { transform: [{ translateY: 0 }], opacity: 1 },
    },
    slideInLeft: {
      duration: 350,
      easing: 'ease-out',
      from: { transform: [{ translateX: -50 }], opacity: 0 },
      to: { transform: [{ translateX: 0 }], opacity: 1 },
    },
    slideInRight: {
      duration: 350,
      easing: 'ease-out',
      from: { transform: [{ translateX: 50 }], opacity: 0 },
      to: { transform: [{ translateX: 0 }], opacity: 1 },
    },

    // Scale animations
    scaleIn: {
      duration: 250,
      easing: 'ease-out',
      from: { transform: [{ scale: 0.9 }], opacity: 0 },
      to: { transform: [{ scale: 1 }], opacity: 1 },
    },
    scaleOut: {
      duration: 250,
      easing: 'ease-in',
      from: { transform: [{ scale: 1 }], opacity: 1 },
      to: { transform: [{ scale: 0.9 }], opacity: 0 },
    },

    // Bounce animation
    bounce: {
      duration: 500,
      easing: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
      from: { transform: [{ scale: 0 }] },
      to: { transform: [{ scale: 1 }] },
    },

    // Pulse animation
    pulse: {
      duration: 1000,
      easing: 'ease-in-out',
      loop: true,
      from: { opacity: 1 },
      to: { opacity: 0.5 },
    },

    // Shake animation
    shake: {
      duration: 500,
      keyframes: [
        { transform: [{ translateX: 0 }] },
        { transform: [{ translateX: -10 }] },
        { transform: [{ translateX: 10 }] },
        { transform: [{ translateX: -10 }] },
        { transform: [{ translateX: 10 }] },
        { transform: [{ translateX: 0 }] },
      ],
    },
  },

  // Spring Configurations (for react-native-reanimated)
  spring: {
    gentle: {
      damping: 20,
      stiffness: 90,
      mass: 1,
    },
    default: {
      damping: 15,
      stiffness: 150,
      mass: 1,
    },
    bouncy: {
      damping: 10,
      stiffness: 100,
      mass: 1,
    },
    snappy: {
      damping: 20,
      stiffness: 300,
      mass: 1,
    },
  },

  // Timing Configurations
  timing: {
    fast: {
      duration: 150,
      easing: 'ease-out',
    },
    normal: {
      duration: 250,
      easing: 'ease-out',
    },
    slow: {
      duration: 350,
      easing: 'ease-out',
    },
  },
};

export default animations;
