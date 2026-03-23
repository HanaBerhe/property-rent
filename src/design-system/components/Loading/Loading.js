/**
 * Design System - Loading Components
 * Skeleton loaders and spinners for better perceived performance
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  ActivityIndicator,
  StyleSheet,
  Animated,
  Easing,
} from 'react-native';
import { colors, spacing } from '../../tokens';

// Skeleton Loader Component
export const Skeleton = ({
  width = '100%',
  height = 20,
  variant = 'rectangular',
  animation = 'pulse',
  style,
}) => {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (animation === 'pulse') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(animatedValue, {
            toValue: 1,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(animatedValue, {
            toValue: 0,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else if (animation === 'wave') {
      Animated.loop(
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1500,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();
    }
  }, [animation]);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  const containerStyle = [
    baseStyles.skeleton,
    {
      width,
      height,
      opacity,
    },
    variant === 'circular' && {
      borderRadius: Math.max(
        typeof width === 'number' ? width : 0,
        typeof height === 'number' ? height : 0
      ) / 2,
    },
    variant === 'rectangular' && {
      borderRadius: spacing.component.radius.sm,
    },
    style,
  ];

  return <Animated.View style={containerStyle} />;
};

// Skeleton Card Component
export const SkeletonCard = ({ style }) => {
  return (
    <View style={[baseStyles.skeletonCard, style]}>
      <Skeleton height={200} style={baseStyles.skeletonImage} />
      <View style={baseStyles.skeletonContent}>
        <Skeleton width="80%" height={24} style={baseStyles.skeletonTitle} />
        <Skeleton width="60%" height={16} style={baseStyles.skeletonSubtitle} />
        <View style={baseStyles.skeletonFooter}>
          <Skeleton width={80} height={32} />
          <Skeleton width={100} height={32} />
        </View>
      </View>
    </View>
  );
};

// Skeleton List Component
export const SkeletonList = ({ count = 3, style }) => {
  return (
    <View style={style}>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={baseStyles.skeletonListItem}>
          <Skeleton variant="circular" width={48} height={48} />
          <View style={baseStyles.skeletonListContent}>
            <Skeleton width="70%" height={16} />
            <Skeleton width="50%" height={14} style={{ marginTop: spacing[2] }} />
          </View>
        </View>
      ))}
    </View>
  );
};

// Spinner Component
export const Spinner = ({
  size = 'md',
  color = colors.primary,
  style,
}) => {
  const spinnerSize = size === 'sm' ? 'small' : size === 'lg' ? 'large' : 'small';
  
  return (
    <View style={[baseStyles.spinnerContainer, style]}>
      <ActivityIndicator size={spinnerSize} color={color} />
    </View>
  );
};

// Full Screen Loading
export const LoadingScreen = ({ message }) => {
  return (
    <View style={baseStyles.loadingScreen}>
      <ActivityIndicator size="large" color={colors.primary} />
      {message && (
        <View style={baseStyles.loadingMessage}>
          <Typography variant="body" color={colors.text.secondary}>
            {message}
          </Typography>
        </View>
      )}
    </View>
  );
};

const baseStyles = StyleSheet.create({
  skeleton: {
    backgroundColor: colors.neutral[300],
  },

  skeletonCard: {
    backgroundColor: colors.surface.card,
    borderRadius: spacing.component.radius.lg,
    overflow: 'hidden',
    marginBottom: spacing[4],
  },

  skeletonImage: {
    marginBottom: 0,
  },

  skeletonContent: {
    padding: spacing[4],
  },

  skeletonTitle: {
    marginBottom: spacing[2],
  },

  skeletonSubtitle: {
    marginBottom: spacing[4],
  },

  skeletonFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  skeletonListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing[4],
    backgroundColor: colors.surface.card,
    borderRadius: spacing.component.radius.md,
    marginBottom: spacing[3],
  },

  skeletonListContent: {
    flex: 1,
    marginLeft: spacing[3],
  },

  spinnerContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing[4],
  },

  loadingScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.surface.background,
  },

  loadingMessage: {
    marginTop: spacing[4],
  },
});

export default {
  Skeleton,
  SkeletonCard,
  SkeletonList,
  Spinner,
  LoadingScreen,
};
