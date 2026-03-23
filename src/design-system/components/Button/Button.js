/**
 * Design System - Button Component
 * Reusable, accessible button with multiple variants
 */

import React, { useMemo } from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  View,
  Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, typography, spacing, shadows } from '../../tokens';

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  onPress,
  style,
  textStyle,
  testID,
  accessibilityLabel,
  ...props
}) => {
  // Memoize styles for performance
  const buttonStyles = useMemo(() => {
    const styles = [baseStyles.button];

    // Variant styles
    switch (variant) {
      case 'primary':
        styles.push(baseStyles.primaryButton);
        break;
      case 'secondary':
        styles.push(baseStyles.secondaryButton);
        break;
      case 'outline':
        styles.push(baseStyles.outlineButton);
        break;
      case 'ghost':
        styles.push(baseStyles.ghostButton);
        break;
      case 'danger':
        styles.push(baseStyles.dangerButton);
        break;
      case 'success':
        styles.push(baseStyles.successButton);
        break;
    }

    // Size styles
    switch (size) {
      case 'sm':
        styles.push(baseStyles.smallButton);
        break;
      case 'md':
        styles.push(baseStyles.mediumButton);
        break;
      case 'lg':
        styles.push(baseStyles.largeButton);
        break;
    }

    // State styles
    if (disabled || loading) {
      styles.push(baseStyles.disabledButton);
    }

    // Full width
    if (fullWidth) {
      styles.push(baseStyles.fullWidth);
    }

    // Custom styles
    if (style) {
      styles.push(style);
    }

    return styles;
  }, [variant, size, disabled, loading, fullWidth, style]);

  const textStyles = useMemo(() => {
    const styles = [baseStyles.text];

    // Variant text styles
    switch (variant) {
      case 'primary':
        styles.push(baseStyles.primaryText);
        break;
      case 'secondary':
        styles.push(baseStyles.secondaryText);
        break;
      case 'outline':
        styles.push(baseStyles.outlineText);
        break;
      case 'ghost':
        styles.push(baseStyles.ghostText);
        break;
      case 'danger':
        styles.push(baseStyles.dangerText);
        break;
      case 'success':
        styles.push(baseStyles.successText);
        break;
    }

    // Size text styles
    switch (size) {
      case 'sm':
        styles.push(baseStyles.smallText);
        break;
      case 'md':
        styles.push(baseStyles.mediumText);
        break;
      case 'lg':
        styles.push(baseStyles.largeText);
        break;
    }

    // Disabled text
    if (disabled || loading) {
      styles.push(baseStyles.disabledText);
    }

    // Custom text styles
    if (textStyle) {
      styles.push(textStyle);
    }

    return styles;
  }, [variant, size, disabled, loading, textStyle]);

  const iconSize = size === 'sm' ? 16 : size === 'lg' ? 24 : 20;
  const iconColor = useMemo(() => {
    if (disabled || loading) return colors.text.disabled;
    
    switch (variant) {
      case 'primary':
      case 'danger':
      case 'success':
        return colors.text.inverse;
      case 'secondary':
        return colors.text.inverse;
      case 'outline':
      case 'ghost':
        return colors.primary;
      default:
        return colors.text.primary;
    }
  }, [variant, disabled, loading]);

  const renderContent = () => {
    if (loading) {
      return (
        <ActivityIndicator
          size="small"
          color={variant === 'outline' || variant === 'ghost' ? colors.primary : colors.text.inverse}
        />
      );
    }

    return (
      <View style={baseStyles.contentContainer}>
        {icon && iconPosition === 'left' && (
          <MaterialCommunityIcons
            name={icon}
            size={iconSize}
            color={iconColor}
            style={baseStyles.iconLeft}
          />
        )}
        <Text style={textStyles}>{children}</Text>
        {icon && iconPosition === 'right' && (
          <MaterialCommunityIcons
            name={icon}
            size={iconSize}
            color={iconColor}
            style={baseStyles.iconRight}
          />
        )}
      </View>
    );
  };

  return (
    <TouchableOpacity
      style={buttonStyles}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      testID={testID}
      accessibilityLabel={accessibilityLabel || children}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading }}
      {...props}
    >
      {renderContent()}
    </TouchableOpacity>
  );
};

const baseStyles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: spacing.component.radius.md,
    ...shadows.md,
  },

  // Variant Styles
  primaryButton: {
    backgroundColor: colors.primary,
    ...shadows.primary,
  },
  secondaryButton: {
    backgroundColor: colors.secondary.main,
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: colors.primary,
    ...shadows.none,
  },
  ghostButton: {
    backgroundColor: 'transparent',
    ...shadows.none,
  },
  dangerButton: {
    backgroundColor: colors.error.main,
    ...shadows.error,
  },
  successButton: {
    backgroundColor: colors.success.main,
    ...shadows.success,
  },

  // Size Styles
  smallButton: {
    height: spacing.component.button.sm,
    paddingHorizontal: spacing[4],
  },
  mediumButton: {
    height: spacing.component.button.md,
    paddingHorizontal: spacing[5],
  },
  largeButton: {
    height: spacing.component.button.lg,
    paddingHorizontal: spacing[6],
  },

  // State Styles
  disabledButton: {
    backgroundColor: colors.neutral[300],
    ...shadows.none,
  },

  // Layout
  fullWidth: {
    width: '100%',
  },

  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Text Styles
  text: {
    ...typography.styles.button,
    textAlign: 'center',
  },

  // Variant Text Styles
  primaryText: {
    color: colors.text.primary,
  },
  secondaryText: {
    color: colors.text.inverse,
  },
  outlineText: {
    color: colors.primary,
  },
  ghostText: {
    color: colors.primary,
  },
  dangerText: {
    color: colors.text.inverse,
  },
  successText: {
    color: colors.text.inverse,
  },

  // Size Text Styles
  smallText: {
    ...typography.styles.buttonSmall,
  },
  mediumText: {
    ...typography.styles.button,
  },
  largeText: {
    ...typography.styles.buttonLarge,
  },

  // Disabled Text
  disabledText: {
    color: colors.text.disabled,
  },

  // Icon Styles
  iconLeft: {
    marginRight: spacing[2],
  },
  iconRight: {
    marginLeft: spacing[2],
  },
});

export default React.memo(Button);
