/**
 * Design System - Typography Component
 * Reusable text components with consistent styling
 */

import React, { useMemo } from 'react';
import { Text, StyleSheet } from 'react-native';
import { colors, typography } from '../../tokens';

const Typography = ({
  children,
  variant = 'body',
  color,
  align = 'left',
  weight,
  style,
  numberOfLines,
  ...props
}) => {
  const textStyles = useMemo(() => {
    const styles = [baseStyles.text];

    // Variant styles
    if (typography.styles[variant]) {
      styles.push(typography.styles[variant]);
    }

    // Color
    if (color) {
      styles.push({ color: colors[color] || color });
    }

    // Alignment
    styles.push({ textAlign: align });

    // Weight
    if (weight) {
      styles.push({ fontWeight: typography.fontWeight[weight] || weight });
    }

    // Custom styles
    if (style) {
      styles.push(style);
    }

    return styles;
  }, [variant, color, align, weight, style]);

  return (
    <Text style={textStyles} numberOfLines={numberOfLines} {...props}>
      {children}
    </Text>
  );
};

// Convenience components for common use cases
export const Heading1 = (props) => <Typography variant="h1" {...props} />;
export const Heading2 = (props) => <Typography variant="h2" {...props} />;
export const Heading3 = (props) => <Typography variant="h3" {...props} />;
export const Heading4 = (props) => <Typography variant="h4" {...props} />;
export const Heading5 = (props) => <Typography variant="h5" {...props} />;
export const Heading6 = (props) => <Typography variant="h6" {...props} />;

export const Body = (props) => <Typography variant="body" {...props} />;
export const BodyLarge = (props) => <Typography variant="bodyLarge" {...props} />;
export const BodySmall = (props) => <Typography variant="bodySmall" {...props} />;

export const Label = (props) => <Typography variant="label" {...props} />;
export const Caption = (props) => <Typography variant="caption" {...props} />;
export const Overline = (props) => <Typography variant="overline" {...props} />;

const baseStyles = StyleSheet.create({
  text: {
    color: colors.text.primary,
  },
});

export default React.memo(Typography);
