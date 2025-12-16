import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';
import { isAdmin } from '../../utils/roleUtils';
import colors from '../../themes/colors';

const AdminProtectedRoute = ({ children }) => {
  const { userInfo } = useSelector(state => state.user);
  
  if (!isAdmin(userInfo)) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Access Denied</Text>
        <Text style={styles.message}>You don't have permission to access this feature.</Text>
        <Text style={styles.subMessage}>Only administrators can access this area.</Text>
      </View>
    );
  }
  
  return children;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: colors.background,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 10,
  },
  message: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 5,
  },
  subMessage: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    opacity: 0.8,
  },
});

export default AdminProtectedRoute;