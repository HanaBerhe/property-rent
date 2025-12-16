import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { IconButton } from 'react-native-paper';
import colors from '../../themes/colors';
import { getAuditLogs, clearAuditLogs } from '../../services/securityService';
import { isAdmin } from '../../utils/roleUtils';
import AdminProtectedRoute from '../../components/admin/AdminProtectedRoute';

const AuditLogScreen = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector(state => state.user);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAuditLogs();
  }, []);

  const loadAuditLogs = async () => {
    setLoading(true);
    try {
      // If user is admin, show all logs, otherwise show only user's logs
      const userId = isAdmin(userInfo) ? null : userInfo.id;
      const logs = await getAuditLogs(userId, 100);
      setAuditLogs(logs);
    } catch (error) {
      console.error('Error loading audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClearLogs = async () => {
    // Only admins can clear logs
    if (!isAdmin(userInfo)) {
      return;
    }

    try {
      await clearAuditLogs();
      setAuditLogs([]);
    } catch (error) {
      console.error('Error clearing audit logs:', error);
    }
  };

  const formatDateTime = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  const getActionDescription = (action) => {
    const actionDescriptions = {
      'LOGIN': 'User logged in',
      'LOGOUT': 'User logged out',
      'CREATE_CONTRACT': 'Created new contract',
      'SIGN_CONTRACT': 'Signed contract',
      'ACTIVATE_CONTRACT': 'Activated contract',
      'CREATE_PAYMENT': 'Created payment record',
      'APPROVE_PAYMENT': 'Approved payment',
      'PROCESS_PAYMENT': 'Processed payment',
      'ADD_PERFORMANCE': 'Added performance record',
      'ADD_MAINTENANCE': 'Added maintenance record',
      'UPDATE_MAINTENANCE': 'Updated maintenance record',
      'ADD_INSURANCE_CLAIM': 'Submitted insurance claim',
      'UPDATE_INSURANCE_CLAIM': 'Updated insurance claim',
      'CREATE_DISPUTE': 'Created dispute',
      'ADD_COMMENT': 'Added comment to dispute',
      'ESCALATE_DISPUTE': 'Escalated dispute',
      'RESOLVE_DISPUTE': 'Resolved dispute',
      'MARK_NOTIFICATION_READ': 'Marked notification as read',
      'DELETE_NOTIFICATION': 'Deleted notification'
    };

    return actionDescriptions[action] || action;
  };

  const renderAuditItem = ({ item }) => (
    <View style={styles.auditCard}>
      <View style={styles.auditHeader}>
        <Text style={styles.auditAction}>{getActionDescription(item.action)}</Text>
        <Text style={styles.auditTime}>{formatDateTime(item.timestamp)}</Text>
      </View>
      
      {item.details && Object.keys(item.details).length > 0 && (
        <View style={styles.auditDetails}>
          {Object.entries(item.details).map(([key, value]) => (
            <Text key={key} style={styles.detailText}>
              <Text style={styles.detailLabel}>{key}:</Text> {JSON.stringify(value)}
            </Text>
          ))}
        </View>
      )}
      
      <Text style={styles.auditUserId}>User ID: {item.userId}</Text>
    </View>
  );

  return (
    <AdminProtectedRoute>
      <ScrollView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <IconButton 
              icon="arrow-left" 
              size={24} 
              iconColor={colors.white} 
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Audit Log</Text>
          {isAdmin(userInfo) && (
            <TouchableOpacity 
              style={styles.clearButton}
              onPress={handleClearLogs}
            >
              <Text style={styles.clearButtonText}>Clear</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Info Banner for Admins */}
        {isAdmin(userInfo) && (
          <View style={styles.infoBanner}>
            <Text style={styles.infoText}>
              As an administrator, you can view all system audit logs.
            </Text>
          </View>
        )}

        {/* Audit Logs List */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text>Loading audit logs...</Text>
          </View>
        ) : auditLogs.length > 0 ? (
          <FlatList
            data={auditLogs}
            renderItem={renderAuditItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContainer}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No audit logs found.</Text>
          </View>
        )}
      </ScrollView>
    </AdminProtectedRoute>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: colors.primary,
  },
  backButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.white,
  },
  clearButton: {
    backgroundColor: '#E17055',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
  },
  clearButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  infoBanner: {
    backgroundColor: '#74B9FF',
    padding: 15,
    margin: 15,
    borderRadius: 10,
  },
  infoText: {
    color: colors.white,
    textAlign: 'center',
    fontSize: 14,
  },
  listContainer: {
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  auditCard: {
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    elevation: 3,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  auditHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  auditAction: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    flex: 1,
  },
  auditTime: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  auditDetails: {
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
    paddingTop: 10,
    marginBottom: 10,
  },
  detailText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 3,
  },
  detailLabel: {
    fontWeight: 'bold',
    color: colors.text,
  },
  auditUserId: {
    fontSize: 12,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
});

export default AuditLogScreen;