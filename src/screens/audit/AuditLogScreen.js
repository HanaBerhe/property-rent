import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  RefreshControl,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, typography, spacing } from '../../themes';
import { supabase } from '../../api/supabase/client';

const AuditLogScreen = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector(state => state.user);
  
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all'); // all, today, week

  // Fetch audit logs from database
  const loadAuditLogs = useCallback(async () => {
    try {
      setLoading(true);

      let query = supabase
        .from('audit_logs')
        .select(`
          *,
          profiles:user_id (
            full_name,
            email,
            role
          )
        `)
        .order('created_at', { ascending: false })
        .limit(100);

      // Apply date filter
      if (filter === 'today') {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        query = query.gte('created_at', today.toISOString());
      } else if (filter === 'week') {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        query = query.gte('created_at', weekAgo.toISOString());
      }

      const { data, error } = await query;

      if (error) throw error;

      setAuditLogs(data || []);
    } catch (error) {
      console.error('Load audit logs error:', error);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useFocusEffect(
    useCallback(() => {
      loadAuditLogs();
    }, [loadAuditLogs])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAuditLogs();
    setRefreshing(false);
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'Unknown';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getActionIcon = (action) => {
    const actionIcons = {
      'INSERT': 'plus-circle',
      'UPDATE': 'pencil-circle',
      'DELETE': 'delete-circle',
      'LOGIN': 'login',
      'LOGOUT': 'logout',
      'CREATE': 'plus-circle',
      'APPROVE': 'check-circle',
      'REJECT': 'close-circle',
      'BLOCK': 'cancel',
      'UNBLOCK': 'check',
    };

    const actionUpper = action?.toUpperCase() || '';
    for (const [key, icon] of Object.entries(actionIcons)) {
      if (actionUpper.includes(key)) return icon;
    }
    return 'information';
  };

  const getActionColor = (action) => {
    const actionUpper = action?.toUpperCase() || '';
    if (actionUpper.includes('DELETE') || actionUpper.includes('BLOCK') || actionUpper.includes('REJECT')) {
      return '#F44336';
    }
    if (actionUpper.includes('CREATE') || actionUpper.includes('INSERT') || actionUpper.includes('APPROVE')) {
      return '#4CAF50';
    }
    if (actionUpper.includes('UPDATE') || actionUpper.includes('EDIT')) {
      return '#FF9800';
    }
    return '#2196F3';
  };

  const renderAuditItem = ({ item }) => {
    const actionColor = getActionColor(item.action);
    const actionIcon = getActionIcon(item.action);

    return (
      <View style={styles.auditCard}>
        <View style={styles.auditHeader}>
          <View style={[styles.iconContainer, { backgroundColor: actionColor + '20' }]}>
            <MaterialCommunityIcons name={actionIcon} size={24} color={actionColor} />
          </View>
          <View style={styles.auditInfo}>
            <Text style={styles.auditAction}>{item.action}</Text>
            <Text style={styles.auditTable}>Table: {item.table_name}</Text>
            {item.profiles && (
              <Text style={styles.auditUser}>
                By: {item.profiles.full_name || item.profiles.email}
              </Text>
            )}
          </View>
          <Text style={styles.auditTime}>{formatDateTime(item.created_at)}</Text>
        </View>

        {item.record_id && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Record ID:</Text>
            <Text style={styles.detailValue} numberOfLines={1}>
              {item.record_id.substring(0, 8)}...
            </Text>
          </View>
        )}

        {item.ip_address && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>IP Address:</Text>
            <Text style={styles.detailValue}>{item.ip_address}</Text>
          </View>
        )}

        {(item.old_values || item.new_values) && (
          <TouchableOpacity 
            style={styles.viewDetailsButton}
            onPress={() => {
              // Could navigate to a detail screen or show modal
              console.log('Old:', item.old_values, 'New:', item.new_values);
            }}
          >
            <MaterialCommunityIcons name="eye" size={16} color="#FF9800" />
            <Text style={styles.viewDetailsText}>View Changes</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  if (userInfo?.role !== 'admin') {
    return (
      <View style={styles.centerContainer}>
        <MaterialCommunityIcons name="shield-lock" size={64} color="#CCC" />
        <Text style={styles.errorText}>Admin access required</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <LinearGradient
          colors={['#263238', '#37474F']}
          style={styles.headerGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Audit Log</Text>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'all' && styles.filterTabActive]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
            All
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'today' && styles.filterTabActive]}
          onPress={() => setFilter('today')}
        >
          <Text style={[styles.filterText, filter === 'today' && styles.filterTextActive]}>
            Today
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'week' && styles.filterTabActive]}
          onPress={() => setFilter('week')}
        >
          <Text style={[styles.filterText, filter === 'week' && styles.filterTextActive]}>
            This Week
          </Text>
        </TouchableOpacity>
      </View>

      {/* Stats Banner */}
      <View style={styles.statsBanner}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{auditLogs.length}</Text>
          <Text style={styles.statLabel}>Total Logs</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {auditLogs.filter(log => {
              const date = new Date(log.created_at);
              const today = new Date();
              return date.toDateString() === today.toDateString();
            }).length}
          </Text>
          <Text style={styles.statLabel}>Today</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {new Set(auditLogs.map(log => log.table_name)).size}
          </Text>
          <Text style={styles.statLabel}>Tables</Text>
        </View>
      </View>

      {/* Audit Logs List */}
      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF9800" />
          <Text style={styles.loadingText}>Loading audit logs...</Text>
        </View>
      ) : auditLogs.length > 0 ? (
        <FlatList
          data={auditLogs}
          renderItem={renderAuditItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh}
              colors={['#FF9800']}
              tintColor="#FF9800"
            />
          }
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="file-document-outline" size={64} color="#CCC" />
          <Text style={styles.emptyText}>No audit logs found</Text>
          <Text style={styles.emptySubtext}>System activities will appear here</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorText: {
    fontSize: 16,
    color: colors.gray,
    marginTop: 16,
  },
  header: {
    height: Platform.OS === 'ios' ? 100 : 80,
    zIndex: 10,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 2 },
      android: { elevation: 4 },
    }),
  },
  headerGradient: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 10,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: 'white',
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  filterTabActive: {
    backgroundColor: '#FF9800',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  filterTextActive: {
    color: 'white',
  },
  statsBanner: {
    flexDirection: 'row',
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: colors.gray,
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: colors.gray,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.gray,
    marginTop: 8,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 30,
  },
  auditCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  auditHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  auditInfo: {
    flex: 1,
  },
  auditAction: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 2,
  },
  auditTable: {
    fontSize: 13,
    color: colors.gray,
    marginBottom: 2,
  },
  auditUser: {
    fontSize: 12,
    color: '#666',
  },
  auditTime: {
    fontSize: 11,
    color: colors.gray,
    marginLeft: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  detailLabel: {
    fontSize: 13,
    color: colors.gray,
  },
  detailValue: {
    fontSize: 13,
    color: '#333',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  viewDetailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
    gap: 6,
  },
  viewDetailsText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FF9800',
  },
});

export default AuditLogScreen;
