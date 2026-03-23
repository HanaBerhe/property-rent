import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../themes';
import { getDashboardStatistics } from '../../api/supabase/admin.service';

const ReportsScreen = () => {
  const navigation = useNavigation();
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const loadStatistics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('Loading dashboard statistics...');

      const result = await getDashboardStatistics();

      if (!result.success) {
        console.error('Statistics error:', result.error);
        throw new Error(result.error);
      }

      console.log('Statistics loaded:', result.statistics);
      setStatistics(result.statistics);
    } catch (error) {
      console.error('Load statistics error:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadStatistics();
    }, [loadStatistics])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStatistics();
    setRefreshing(false);
  };

  const reports = [
    {
      id: 'payment-history',
      title: 'Payment History',
      description: 'View all payment transactions and revenue',
      icon: 'cash-multiple',
      color: '#4CAF50',
      screen: 'PaymentHistoryReport',
    },
    {
      id: 'performance-sheet',
      title: 'Performance Sheet',
      description: 'Equipment performance and efficiency metrics',
      icon: 'chart-line',
      color: '#2196F3',
      screen: 'PerformanceSheetReport',
    },
    {
      id: 'working-hours',
      title: 'Working Hours',
      description: 'Equipment usage and working hours tracking',
      icon: 'clock-outline',
      color: '#FF9800',
      screen: 'WorkingHoursReport',
    },
  ];

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount || 0);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <LinearGradient colors={['#263238', '#37474F']} style={styles.headerGradient}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Reports</Text>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      <ScrollView 
        style={styles.scrollView}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh} 
            colors={['#FF9800']} 
            tintColor="#FF9800" 
          />
        }
      >
        <View style={styles.introCard}>
          <MaterialCommunityIcons name="file-chart" size={48} color="#FF9800" />
          <Text style={styles.introTitle}>Business Reports</Text>
          <Text style={styles.introText}>
            Access comprehensive reports to track your equipment rental business performance
          </Text>
        </View>

        {loading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#FF9800" />
            <Text style={styles.loadingText}>Loading statistics...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <MaterialCommunityIcons name="alert-circle" size={48} color="#F44336" />
            <Text style={styles.errorTitle}>Failed to Load Statistics</Text>
            <Text style={styles.errorMessage}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={loadStatistics}>
              <MaterialCommunityIcons name="refresh" size={20} color="white" />
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : statistics ? (
          <>
            {/* Platform Statistics */}
            <View style={styles.statsSection}>
              <Text style={styles.sectionTitle}>Platform Overview</Text>
              
              <View style={styles.statsGrid}>
                <View style={[styles.statCard, { backgroundColor: '#E3F2FD' }]}>
                  <MaterialCommunityIcons name="account-group" size={32} color="#2196F3" />
                  <Text style={styles.statValue}>{statistics.users?.total || 0}</Text>
                  <Text style={styles.statLabel}>Total Users</Text>
                  <Text style={styles.statSubtext}>
                    {statistics.users?.verified || 0} verified
                  </Text>
                </View>

                <View style={[styles.statCard, { backgroundColor: '#FFF3E0' }]}>
                  <MaterialCommunityIcons name="tools" size={32} color="#FF9800" />
                  <Text style={styles.statValue}>{statistics.equipment?.total || 0}</Text>
                  <Text style={styles.statLabel}>Equipment</Text>
                  <Text style={styles.statSubtext}>
                    {statistics.equipment?.available || 0} available
                  </Text>
                </View>

                <View style={[styles.statCard, { backgroundColor: '#E8F5E9' }]}>
                  <MaterialCommunityIcons name="calendar-check" size={32} color="#4CAF50" />
                  <Text style={styles.statValue}>{statistics.bookings?.total || 0}</Text>
                  <Text style={styles.statLabel}>Bookings</Text>
                  <Text style={styles.statSubtext}>
                    {statistics.bookings?.active || 0} active
                  </Text>
                </View>

                <View style={[styles.statCard, { backgroundColor: '#F3E5F5' }]}>
                  <MaterialCommunityIcons name="cash" size={32} color="#9C27B0" />
                  <Text style={styles.statValue}>{formatCurrency(statistics.bookings?.totalRevenue || 0)}</Text>
                  <Text style={styles.statLabel}>Revenue</Text>
                  <Text style={styles.statSubtext}>
                    {statistics.bookings?.completed || 0} completed
                  </Text>
                </View>
              </View>

              {/* Additional Stats Row */}
              <View style={styles.statsRow}>
                <View style={[styles.miniStatCard, { backgroundColor: '#FFEBEE' }]}>
                  <MaterialCommunityIcons name="alert-circle" size={24} color="#F44336" />
                  <View style={styles.miniStatInfo}>
                    <Text style={styles.miniStatValue}>{statistics.disputes?.open || 0}</Text>
                    <Text style={styles.miniStatLabel}>Open Disputes</Text>
                  </View>
                </View>

                <View style={[styles.miniStatCard, { backgroundColor: '#E0F2F1' }]}>
                  <MaterialCommunityIcons name="cash-check" size={24} color="#009688" />
                  <View style={styles.miniStatInfo}>
                    <Text style={styles.miniStatValue}>{statistics.payments?.pending || 0}</Text>
                    <Text style={styles.miniStatLabel}>Pending Payments</Text>
                  </View>
                </View>
              </View>
            </View>
          </>
        ) : null}

        <View style={styles.reportsContainer}>
          <Text style={styles.sectionTitle}>Available Reports</Text>
          {reports.map((report) => (
            <TouchableOpacity
              key={report.id}
              style={styles.reportCard}
              onPress={() => navigation.navigate(report.screen)}
            >
              <View style={[styles.reportIcon, { backgroundColor: `${report.color}20` }]}>
                <MaterialCommunityIcons name={report.icon} size={32} color={report.color} />
              </View>
              <View style={styles.reportInfo}>
                <Text style={styles.reportTitle}>{report.title}</Text>
                <Text style={styles.reportDescription}>{report.description}</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={24} color={colors.gray} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.tipsCard}>
          <View style={styles.tipsHeader}>
            <MaterialCommunityIcons name="lightbulb-outline" size={24} color="#FF9800" />
            <Text style={styles.tipsTitle}>Report Tips</Text>
          </View>
          <View style={styles.tipItem}>
            <MaterialCommunityIcons name="check-circle" size={16} color="#4CAF50" />
            <Text style={styles.tipText}>Export reports to PDF or Excel for sharing</Text>
          </View>
          <View style={styles.tipItem}>
            <MaterialCommunityIcons name="check-circle" size={16} color="#4CAF50" />
            <Text style={styles.tipText}>Filter by date range for specific periods</Text>
          </View>
          <View style={styles.tipItem}>
            <MaterialCommunityIcons name="check-circle" size={16} color="#4CAF50" />
            <Text style={styles.tipText}>Use charts to visualize trends and patterns</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  header: { height: Platform.OS === 'ios' ? 100 : 80, ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1 }, android: { elevation: 4 } }) },
  headerGradient: { flex: 1, justifyContent: 'flex-end', paddingBottom: 10 },
  headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: 'white' },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  scrollView: { flex: 1 },
  loadingContainer: { padding: 40, alignItems: 'center' },
  loadingText: { marginTop: 12, fontSize: 14, color: colors.gray },
  errorContainer: { padding: 40, alignItems: 'center' },
  errorTitle: { fontSize: 18, fontWeight: 'bold', color: '#F44336', marginTop: 16, textAlign: 'center' },
  errorMessage: { fontSize: 14, color: colors.gray, marginTop: 8, textAlign: 'center' },
  retryButton: { marginTop: 16, backgroundColor: '#FF9800', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8, flexDirection: 'row', alignItems: 'center', gap: 8 },
  retryText: { color: 'white', fontSize: 14, fontWeight: 'bold' },
  introCard: { backgroundColor: 'white', margin: 16, borderRadius: 12, padding: 24, alignItems: 'center', elevation: 2 },
  introTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', marginTop: 12, marginBottom: 8 },
  introText: { fontSize: 14, color: colors.gray, textAlign: 'center', lineHeight: 20 },
  statsSection: { paddingHorizontal: 16, marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 12, paddingHorizontal: 16 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 12 },
  statCard: { flex: 1, minWidth: '47%', borderRadius: 12, padding: 16, alignItems: 'center', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4 },
  statValue: { fontSize: 24, fontWeight: 'bold', color: '#333', marginTop: 8 },
  statLabel: { fontSize: 12, color: colors.gray, marginTop: 4, textAlign: 'center' },
  statSubtext: { fontSize: 11, color: colors.gray, marginTop: 2, textAlign: 'center' },
  statsRow: { flexDirection: 'row', gap: 12 },
  miniStatCard: { flex: 1, flexDirection: 'row', alignItems: 'center', borderRadius: 12, padding: 12, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, gap: 12 },
  miniStatInfo: { flex: 1 },
  miniStatValue: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  miniStatLabel: { fontSize: 11, color: colors.gray, marginTop: 2 },
  reportsContainer: { paddingHorizontal: 16, marginBottom: 16 },
  reportCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 },
  reportIcon: { width: 56, height: 56, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  reportInfo: { flex: 1 },
  reportTitle: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 4 },
  reportDescription: { fontSize: 13, color: colors.gray, lineHeight: 18 },
  tipsCard: { backgroundColor: 'white', margin: 16, borderRadius: 12, padding: 16, elevation: 2, marginBottom: 30 },
  tipsHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 },
  tipsTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  tipItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 8 },
  tipText: { fontSize: 13, color: colors.gray, flex: 1 },
});

export default ReportsScreen;
