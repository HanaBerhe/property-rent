/**
 * Design System - Card Component
 * Reusable card container with multiple variants
 */

import React, { useMemo } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, spacing, shadows } from '../../tokens';

const Card = ({
  children,
  variant = 'elevated',
  padding = 'md',
  onPress,
  style,
  testID,
  ...props
}) => {
  const cardStyles = useMemo(() => {
    const styles = [baseStyles.card];

    // Variant styles
    switch (variant) {
      case 'elevated':
        styles.push(baseStyles.elevated);
        break;
      case 'outlined':
        styles.push(baseStyles.outlined);
        break;
      case 'flat':
        styles.push(baseStyles.flat);
        break;
    }

    // Padding styles
    switch (padding) {
      case 'none':
        styles.push(baseStyles.paddingNone);
        break;
      case 'sm':
        styles.push(baseStyles.paddingSm);
        break;
      case 'md':
        styles.push(baseStyles.paddingMd);
        break;
      case 'lg':
        styles.push(baseStyles.paddingLg);
        break;
    }

    // Custom styles
    if (style) {
      styles.push(style);
    }

    return styles;
  }, [variant, padding, style]);

  // If onPress is provided, make it touchable
  if (onPress) {
    return (
      <TouchableOpacity
        style={cardStyles}
        onPress={onPress}
        activeOpacity={0.8}
        testID={testID}
        accessibilityRole="button"
        {...props}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={cardStyles} testID={testID} {...props}>
      {children}
    </View>
  );
};

const baseStyles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface.card,
    borderRadius: spacing.component.radius.lg,
    overflow: 'hidden',
  },

  // Variant Styles
  elevated: {
    ...shadows.md,
  },
  outlined: {
    borderWidth: 1,
    borderColor: colors.border.main,
    ...shadows.none,
  },
  flat: {
    backgroundColor: colors.neutral[100],
    ...shadows.none,
  },

  // Padding Styles
  paddingNone: {
    padding: 0,
  },
  paddingSm: {
    padding: spacing.component.padding.sm,
  },
  paddingMd: {
    padding: spacing.component.padding.md,
  },
  paddingLg: {
    padding: spacing.component.padding.lg,
  },
});

export default React.memo(Card);
