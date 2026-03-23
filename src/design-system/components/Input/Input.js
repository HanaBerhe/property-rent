/**
 * Design System - Input Component
 * Reusable text input with validation and icons
 */

import React, { useState, useMemo } from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, typography, spacing, shadows } from '../../tokens';

const Input = ({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  helperText,
  leftIcon,
  rightIcon,
  onRightIconPress,
  variant = 'default',
  size = 'md',
  disabled = false,
  secureTextEntry = false,
  multiline = false,
  numberOfLines = 1,
  style,
  inputStyle,
  testID,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const containerStyles = useMemo(() => {
    const styles = [baseStyles.container];
    if (style) styles.push(style);
    return styles;
  }, [style]);

  const inputContainerStyles = useMemo(() => {
    const styles = [baseStyles.inputContainer];

    // Variant styles
    switch (variant) {
      case 'default':
        styles.push(baseStyles.defaultVariant);
        break;
      case 'filled':
        styles.push(baseStyles.filledVariant);
        break;
      case 'outlined':
        styles.push(baseStyles.outlinedVariant);
        break;
    }

    // Size styles
    switch (size) {
      case 'sm':
        styles.push(baseStyles.smallSize);
        break;
      case 'md':
        styles.push(baseStyles.mediumSize);
        break;
      case 'lg':
        styles.push(baseStyles.largeSize);
        break;
    }

    // State styles
    if (isFocused) {
      styles.push(baseStyles.focused);
    }
    if (error) {
      styles.push(baseStyles.error);
    }
    if (disabled) {
      styles.push(baseStyles.disabled);
    }

    return styles;
  }, [variant, size, isFocused, error, disabled]);

  const textInputStyles = useMemo(() => {
    const styles = [baseStyles.input];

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

    if (leftIcon) {
      styles.push(baseStyles.inputWithLeftIcon);
    }
    if (rightIcon || secureTextEntry) {
      styles.push(baseStyles.inputWithRightIcon);
    }
    if (multiline) {
      styles.push(baseStyles.multilineInput);
    }
    if (inputStyle) {
      styles.push(inputStyle);
    }

    return styles;
  }, [size, leftIcon, rightIcon, secureTextEntry, multiline, inputStyle]);

  const iconSize = size === 'sm' ? 18 : size === 'lg' ? 24 : 20;

  const handleRightIconPress = () => {
    if (secureTextEntry) {
      setIsPasswordVisible(!isPasswordVisible);
    } else if (onRightIconPress) {
      onRightIconPress();
    }
  };

  const getRightIconName = () => {
    if (secureTextEntry) {
      return isPasswordVisible ? 'eye-off' : 'eye';
    }
    return rightIcon;
  };

  return (
    <View style={containerStyles}>
      {label && <Text style={baseStyles.label}>{label}</Text>}
      
      <View style={inputContainerStyles}>
        {leftIcon && (
          <MaterialCommunityIcons
            name={leftIcon}
            size={iconSize}
            color={error ? colors.error.main : isFocused ? colors.primary : colors.text.secondary}
            style={baseStyles.leftIcon}
          />
        )}

        <TextInput
          style={textInputStyles}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.text.hint}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          editable={!disabled}
          multiline={multiline}
          numberOfLines={numberOfLines}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          testID={testID}
          accessibilityLabel={label || placeholder}
          {...props}
        />

        {(rightIcon || secureTextEntry) && (
          <TouchableOpacity
            onPress={handleRightIconPress}
            style={baseStyles.rightIconContainer}
            disabled={!secureTextEntry && !onRightIconPress}
          >
            <MaterialCommunityIcons
              name={getRightIconName()}
              size={iconSize}
              color={error ? colors.error.main : isFocused ? colors.primary : colors.text.secondary}
            />
          </TouchableOpacity>
        )}
      </View>

      {(error || helperText) && (
        <Text style={[baseStyles.helperText, error && baseStyles.errorText]}>
          {error || helperText}
        </Text>
      )}
    </View>
  );
};

const baseStyles = StyleSheet.create({
  container: {
    marginBottom: spacing[4],
  },

  label: {
    ...typography.styles.label,
    color: colors.text.primary,
    marginBottom: spacing[2],
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: spacing.component.radius.md,
    backgroundColor: colors.surface.card,
  },

  // Variant Styles
  defaultVariant: {
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  filledVariant: {
    backgroundColor: colors.neutral[100],
    borderWidth: 0,
  },
  outlinedVariant: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: colors.border.main,
  },

  // Size Styles
  smallSize: {
    height: spacing.component.input.sm,
    paddingHorizontal: spacing[3],
  },
  mediumSize: {
    height: spacing.component.input.md,
    paddingHorizontal: spacing[4],
  },
  largeSize: {
    height: spacing.component.input.lg,
    paddingHorizontal: spacing[5],
  },

  // State Styles
  focused: {
    borderColor: colors.primary,
    ...Platform.select({
      ios: shadows.sm,
      android: { elevation: 2 },
    }),
  },
  error: {
    borderColor: colors.error.main,
  },
  disabled: {
    backgroundColor: colors.neutral[200],
    opacity: 0.6,
  },

  // Input Styles
  input: {
    flex: 1,
    color: colors.text.primary,
    ...typography.styles.body,
  },

  // Size Text Styles
  smallText: {
    ...typography.styles.bodySmall,
  },
  mediumText: {
    ...typography.styles.body,
  },
  largeText: {
    ...typography.styles.bodyLarge,
  },

  inputWithLeftIcon: {
    marginLeft: spacing[2],
  },
  inputWithRightIcon: {
    marginRight: spacing[2],
  },
  multilineInput: {
    height: 'auto',
    minHeight: 80,
    paddingVertical: spacing[3],
    textAlignVertical: 'top',
  },

  // Icon Styles
  leftIcon: {
    marginRight: spacing[2],
  },
  rightIconContainer: {
    padding: spacing[1],
    marginLeft: spacing[2],
  },

  // Helper Text
  helperText: {
    ...typography.styles.caption,
    color: colors.text.secondary,
    marginTop: spacing[1],
    marginLeft: spacing[1],
  },
  errorText: {
    color: colors.error.main,
  },
});

export default React.memo(Input);
