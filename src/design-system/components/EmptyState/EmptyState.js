/**
 * Design System - Empty State Component
 * Consistent empty state patterns across the app
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../../tokens';
import Typography from '../Typography';
import Button from '../Button';

const EmptyState = ({
  icon = 'inbox-outline',
  title = 'No items found',
  description,
  actionLabel,
  onActionPress,
  secondaryActionLabel,
  onSecondaryActionPress,
  style,
}) => {
  return (
    <View style={[baseStyles.container, style]}>
      <View style={baseStyles.iconContainer}>
        <MaterialCommunityIcons
          name={icon}
          size={80}
          color={colors.neutral[400]}
        />
      </View>

      <Typography variant="h5" align="center" style={baseStyles.title}>
        {title}
      </Typography>

      {description && (
        <Typography
          variant="body"
          color={colors.text.secondary}
          align="center"
          style={baseStyles.description}
        >
          {description}
        </Typography>
      )}

      {actionLabel && onActionPress && (
        <View style={baseStyles.actionsContainer}>
          <Button
            variant="primary"
            onPress={onActionPress}
            style={baseStyles.primaryAction}
          >
            {actionLabel}
          </Button>

          {secondaryActionLabel && onSecondaryActionPress && (
            <Button
              variant="ghost"
              onPress={onSecondaryActionPress}
              style={baseStyles.secondaryAction}
            >
              {secondaryActionLabel}
            </Button>
          )}
        </View>
      )}
    </View>
  );
};

// Preset Empty States
export const EmptyListState = (props) => (
  <EmptyState
    icon="format-list-bulleted"
    title="No items yet"
    description="Your list is empty. Add your first item to get started."
    {...props}
  />
);

export const EmptySearchState = (props) => (
  <EmptyState
    icon="magnify"
    title="No results found"
    description="We couldn't find any items matching your search. Try different keywords."
    {...props}
  />
);

export const EmptyBookingsState = (props) => (
  <EmptyState
    icon="calendar-blank"
    title="No bookings yet"
    description="You don't have any bookings. Start browsing equipment to make your first booking."
    {...props}
  />
);

export const EmptyPropertiesState = (props) => (
  <EmptyState
    icon="home-outline"
    title="No properties listed"
    description="You haven't listed any equipment yet. Add your first property to start earning."
    {...props}
  />
);

export const ErrorState = (props) => (
  <EmptyState
    icon="alert-circle-outline"
    title="Something went wrong"
    description="We encountered an error. Please try again."
    actionLabel="Retry"
    {...props}
  />
);

export const NoConnectionState = (props) => (
  <EmptyState
    icon="wifi-off"
    title="No internet connection"
    description="Please check your connection and try again."
    actionLabel="Retry"
    {...props}
  />
);

const baseStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing[8],
  },

  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.neutral[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing[6],
  },

  title: {
    marginBottom: spacing[3],
  },

  description: {
    marginBottom: spacing[6],
    maxWidth: 300,
  },

  actionsContainer: {
    width: '100%',
    maxWidth: 300,
  },

  primaryAction: {
    marginBottom: spacing[3],
  },

  secondaryAction: {
    // No additional styles needed
  },
});

export default React.memo(EmptyState);
