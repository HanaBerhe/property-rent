# UI Components

## Button Component

Reusable button component with multiple variants and sizes.

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| title | string | required | Button text |
| onPress | function | required | Press handler |
| variant | 'solid' \| 'outline' | 'solid' | Button style variant |
| size | 'large' \| 'medium' | 'large' | Button size |
| disabled | boolean | false | Disable button |
| loading | boolean | false | Show loading indicator |
| style | object | - | Custom container style |
| textStyle | object | - | Custom text style |

### Usage

```javascript
import Button from '../components/ui/Button';

// Solid button (default)
<Button
  title="Login"
  onPress={handleLogin}
/>

// Outline button
<Button
  title="Sign Up"
  variant="outline"
  onPress={handleSignUp}
/>

// Medium size button
<Button
  title="Submit"
  size="medium"
  onPress={handleSubmit}
/>

// Loading state
<Button
  title="Processing"
  loading={isLoading}
  onPress={handleSubmit}
/>

// Disabled state
<Button
  title="Submit"
  disabled={!isValid}
  onPress={handleSubmit}
/>

// Custom styling
<Button
  title="Custom"
  onPress={handlePress}
  style={{ marginTop: 20 }}
  textStyle={{ fontSize: 18 }}
/>
```

### Variants

#### Solid
- Forest green background (#228B22)
- White text
- Best for primary actions

#### Outline
- Transparent background
- White border (2px)
- White text
- Best for secondary actions

### Sizes

#### Large
- Height: 56px
- Padding: 16px vertical, 32px horizontal
- Font size: 20px

#### Medium
- Height: 48px
- Padding: 8px vertical, 24px horizontal
- Font size: 16px
