import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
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
import { getDashboardStatistics } from '../../api/supabase/admin.service';

const AdminDashboardScreen = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector(state => state.user);
  
  const [stats, setStats] = useState({
    totalEquipment: 0,
    pendingVerification: 0,
    activeBookings: 0,
    totalUsers: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch admin statistics using admin service
  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);

      const result = await getDashboardStatistics();

      if (result.success) {
        const { statistics } = result;
        setStats({
          totalEquipment: statistics.equipment?.total || 0,
          pendingVerification: statistics.equipment?.pending || 0,
          activeBookings: statistics.bookings?.active || 0,
          totalUsers: statistics.users?.total || 0,
          totalRevenue: statistics.bookings?.totalRevenue?.toFixed(2) || '0.00',
        });
      } else {
        console.error('Failed to fetch stats:', result.error);
      }
    } catch (error) {
      console.error('Fetch stats error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchStats();
    }, [fetchStats])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchStats();
    setRefreshing(false);
  };

  const adminActions = [
    {
      id: 'users',
      title: 'User Management',
      description: `${stats.totalUsers} total users`,
      icon: 'account-multiple',
      color: '#2196F3',
      screen: 'UserManagement', // Navigate within AdminDashboardStack
    },
    {
      id: 'equipment',
      title: 'Equipment Verification',
      description: `${stats.pendingVerification} pending verification`,
      icon: 'clipboard-check',
      color: '#FF9800',
      screen: 'EquipmentVerification',
    },
    {
      id: 'disputes',
      title: 'Dispute Resolution',
      description: 'Handle user disputes',
      icon: 'alert-circle',
      color: '#F44336',
      screen: 'AdminDisputes', // This is in AdminDashboardStack
    },
    {
      id: 'categories',
      title: 'Categories & Pricing',
      description: 'Manage pricing rules',
      icon: 'tag-multiple',
      color: '#673AB7',
      screen: 'CategoryManagement',
    },
    {
      id: 'contracts',
      title: 'Contract Management',
      description: 'View and manage contracts',
      icon: 'file-document',
      color: '#4CAF50',
      tab: 'ContractsTab',
      screen: 'ContractList',
    },
    {
      id: 'insurance',
      title: 'Insurance Management',
      description: 'Manage insurance policies',
      icon: 'shield-check',
      color: '#9C27B0',
      tab: 'ContractsTab',
      screen: 'InsuranceList',
    },
    {
      id: 'machinery',
      title: 'Machinery Tracking',
      description: 'Monitor equipment performance',
      icon: 'cog',
      color: '#00BCD4',
      tab: 'MachineryTab',
      screen: 'MachineryList',
    },
    {
      id: 'payments',
      title: 'Payment Oversight',
      description: `Monitor transactions & commissions`,
      icon: 'cash-multiple',
      color: '#8BC34A',
      screen: 'PaymentOversight',
    },
    {
      id: 'compliance',
      title: 'Content & Compliance',
      description: 'Enforce platform policies',
      icon: 'shield-check',
      color: '#00BCD4',
      screen: 'ComplianceControl',
    },
    {
      id: 'reports',
      title: 'System Reports',
      description: 'Analytics and insights',
      icon: 'chart-bar',
      color: '#FF5722',
      tab: 'ReportsTab',
      screen: 'Reports',
    },
    {
      id: 'analytics',
      title: 'Analytics Dashboard',
      description: 'Revenue, vendors & corporate',
      icon: 'chart-line',
      color: '#00BCD4',
      screen: 'AnalyticsDashboard',
    },
    {
      id: 'audit',
      title: 'Audit Logs',
      description: 'System activity tracking',
      icon: 'clipboard-list',
      color: '#607D8B',
      screen: 'AuditLog', // This is in AdminDashboardStack
    },
  ];

  const handleNavigate = (action) => {
    if (action.tab) {
      // Navigate to tab first, then to screen within that tab
      navigation.navigate(action.tab, { screen: action.screen });
    } else {
      // Navigate within current stack
      navigation.navigate(action.screen);
    }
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
            <View>
              <Text style={styles.headerTitle}>Admin Dashboard</Text>
              <Text style={styles.headerSubtitle}>
                Welcome, {userInfo?.full_name || 'Administrator'}
              </Text>
            </View>
            <TouchableOpacity onPress={onRefresh} style={styles.refreshButton}>
              <MaterialCommunityIcons name="refresh" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            colors={['#FF9800']}
            tintColor="#FF9800"
          />
        }
      >
        {loading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#FF9800" />
          </View>
        ) : (
          <>
            {/* Stats Cards */}
            <View style={styles.statsContainer}>
              <View style={[styles.statCard, { backgroundColor: '#FFF3E0' }]}>
                <MaterialCommunityIcons name="package-variant" size={32} color="#FF9800" />
                <Text style={styles.statValue}>{stats.totalEquipment}</Text>
                <Text style={styles.statLabel}>Total Equipment</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: '#E3F2FD' }]}>
                <MaterialCommunityIcons name="account-group" size={32} color="#2196F3" />
                <Text style={styles.statValue}>{stats.totalUsers}</Text>
                <Text style={styles.statLabel}>Total Users</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: '#E8F5E9' }]}>
                <MaterialCommunityIcons name="calendar-check" size={32} color="#4CAF50" />
                <Text style={styles.statValue}>{stats.activeBookings}</Text>
                <Text style={styles.statLabel}>Active Bookings</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: '#F3E5F5' }]}>
                <MaterialCommunityIcons name="cash" size={32} color="#9C27B0" />
                <Text style={styles.statValue}>{stats.totalRevenue} ETB</Text>
                <Text style={styles.statLabel}>Total Revenue</Text>
              </View>
            </View>

            {/* Admin Actions */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Administration Tools</Text>
              {adminActions.map(action => (
                <TouchableOpacity
                  key={action.id}
                  style={styles.actionCard}
                  onPress={() => handleNavigate(action)}
                >
                  <View style={[styles.iconContainer, { backgroundColor: action.color + '20' }]}>
                    <MaterialCommunityIcons 
                      name={action.icon} 
                      size={24} 
                      color={action.color} 
                    />
                  </View>
                  <View style={styles.actionInfo}>
                    <Text style={styles.actionTitle}>{action.title}</Text>
                    <Text style={styles.actionDescription}>{action.description}</Text>
                  </View>
                  <MaterialCommunityIcons 
                    name="chevron-right" 
                    size={24} 
                    color={colors.gray} 
                  />
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}
      </ScrollView>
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
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  refreshButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 12,
  },
  statCard: {
    width: '47%',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: colors.gray,
    textAlign: 'center',
    marginTop: 4,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  actionInfo: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  actionDescription: {
    fontSize: 13,
    color: colors.gray,
  },
});

export default AdminDashboardScreen;
