import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from '../../themes/colors';

const StatusBadge = ({ status }) => {
  const getStatusStyles = (status) => {
    switch (status.toLowerCase()) {
      case 'active':
        return {
          backgroundColor: '#eafaf1',
          textColor: colors.success,
        };
      case 'pending':
        return {
          backgroundColor: '#fef9e7',
          textColor: colors.warning,
        };
      case 'completed':
        return {
          backgroundColor: '#ebf5fb',
          textColor: colors.primary,
        };
      default:
        return {
          backgroundColor: '#f8f9fa',
          textColor: colors.textSecondary,
        };
    }
  };

  const { backgroundColor, textColor } = getStatusStyles(status);

  return (
    <View style={[styles.badge, { backgroundColor }]}>
      <Text style={[styles.text, { color: textColor }]}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default StatusBadge;