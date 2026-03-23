# Ethioz Rent Design System

## Overview
Centralized theme configuration for consistent styling across the app.

## Usage

```javascript
import { colors, typography, spacing } from '../themes';
// or
import theme from '../themes';
```

## Colors

### Brand Colors
- `primary`: #228B22 (Forest Green) - Main brand color
- `primaryDark`: #1a6b1a - Darker shade for hover/active states
- `primaryLight`: #2ea02e - Lighter shade for backgrounds

### Neutral Colors
- `white`: #ffffff
- `black`: #000000
- `dark`: #1a1a1a
- `gray`: #7f8c8d
- `lightGray`: #ecf0f1

### Background
- `background`: #f8f9fa - Default background
- `overlay`: rgba(0, 0, 0, 0.6) - Dark overlay for images

### Status Colors
- `success`: #27ae60
- `warning`: #f39c12
- `danger`: #e74c3c
- `info`: #3498db

## Typography

### Font Family
- `regular`: 'Montserrat'
- `bold`: 'Montserrat-Bold'
- `semiBold`: 'Montserrat-SemiBold'

### Font Sizes
- `xs`: 12
- `sm`: 14
- `md`: 16
- `lg`: 20
- `xl`: 24
- `xxl`: 32
- `xxxl`: 48

### Font Weights
- `regular`: '400'
- `medium`: '500'
- `semiBold`: '600'
- `bold`: '700'

## Spacing

- `xs`: 4
- `sm`: 8
- `md`: 16
- `lg`: 24
- `xl`: 32
- `xxl`: 48
- `xxxl`: 64

## Example Usage

```javascript
import { colors, typography, spacing } from '../themes';

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
    marginBottom: spacing.md,
  },
});
```
