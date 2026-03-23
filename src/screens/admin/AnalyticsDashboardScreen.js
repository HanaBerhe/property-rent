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
import { useSelector } from 'react-redux';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { format, subDays } from 'date-fns';

import { getComprehensiveAnalytics } from '../../services/analytics.service';

const AnalyticsDashboardScreen = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector((state) => state.user);

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dateRange, setDateRange] = useState('30days');

  const getDateRange = () => {
    const endDate = new Date().toISOString();
    let startDate;

    switch (dateRange) {
      case '7days':
        startDate = subDays(new Date(), 7).toISOString();
        break;
      case '30days':
        startDate = subDays(new Date(), 30).toISOString();
        break;
      case '90days':
        startDate = subDays(new Date(), 90).toISOString();
        break;
      case '1year':
        startDate = subDays(new Date(), 365).toISOString();
        break;
      default:
        startDate = subDays(new Date(), 30).toISOString();
    }

    return { startDate, endDate };
  };

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      const { startDate, endDate } = getDateRange();

      const result = await getComprehensiveAnalytics(startDate, endDate);

      if (result.success) {
        setAnalytics(result.analytics);
      }
    } catch (error) {
      console.error('Load analytics error:', error);
    } finally {
      setLoading(false);
    }
  }, [dateRange]);

  useFocusEffect(
    useCallback(() => {
      loadAnalytics();
    }, [loadAnalytics])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAnalytics();
    setRefreshing(false);
  };

  if (userInfo?.role !== 'admin') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <LinearGradient colors={['#263238', '#37474F']} style={styles.headerGradient}>
            <View style={styles.headerContent}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Analytics Dashboard</Text>
              <View style={{ width: 40 }} />
            </View>
          </LinearGradient>
        </View>
        <View style={styles.centerContainer}>
          <MaterialCommunityIcons name="shield-lock" size={64} color="#CCC" />
          <Text style={styles.errorText}>Admin access required</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <LinearGradient colors={['#263238', '#37474F']} style={styles.headerGradient}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Analytics Dashboard</Text>
            <TouchableOpacity onPress={onRefresh} style={styles.refreshButton}>
              <MaterialCommunityIcons name="refresh" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </View>

      {/* Date Range Selector */}
      <View style={styles.dateRangeContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateRangeScroll}>
          {['7days', '30days', '90days', '1year'].map((range) => (
            <TouchableOpacity
              key={range}
              style={[styles.dateRangeButton, dateRange === range && styles.dateRangeButtonActive]}
              onPress={() => setDateRange(range)}
            >
              <Text style={[styles.dateRangeText, dateRange === range && styles.dateRangeTextActive]}>
                {range === '7days' ? '7 Days' : range === '30days' ? '30 Days' : range === '90days' ? '90 Days' : '1 Year'}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF9800" />
          <Text style={styles.loadingText}>Loading analytics...</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF9800']} />}
        >
          {/* Revenue Analytics */}
          {analytics?.revenue && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Revenue Analytics</Text>
              <View style={styles.revenueCard}>
                <View style={styles.revenueRow}>
                  <Text style={styles.revenueLabel}>Total Revenue:</Text>
                  <Text style={styles.revenueValue}>
                    {analytics.revenue.summary.totalRevenue.toFixed(2)} ETB
                  </Text>
                </View>
                <View style={styles.revenueRow}>
                  <Text style={styles.revenueLabel}>Platform Commission (5%):</Text>
                  <Text style={[styles.revenueValue, { color: '#FF9800' }]}>
                    {analytics.revenue.summary.platformCommission.toFixed(2)} ETB
                  </Text>
                </View>
                <View style={styles.revenueRow}>
                  <Text style={styles.revenueLabel}>Vendor Revenue:</Text>
                  <Text style={[styles.revenueValue, { color: '#4CAF50' }]}>
                    {analytics.revenue.summary.vendorRevenue.toFixed(2)} ETB
                  </Text>
                </View>
                <View style={[styles.revenueRow, styles.revenueHighlight]}>
                  <Text style={styles.revenueLabelBold}>Avg Booking Value:</Text>
                  <Text style={styles.revenueValueBold}>
                    {analytics.revenue.summary.averageBookingValue.toFixed(2)} ETB
                  </Text>
                </View>
              </View>

              <View style={styles.statsGrid}>
                <View style={[styles.statCard, { backgroundColor: '#E8F5E9' }]}>
                  <MaterialCommunityIcons name="check-circle" size={24} color="#4CAF50" />
                  <Text style={styles.statValue}>{analytics.revenue.summary.completedBookings}</Text>
                  <Text style={styles.statLabel}>Completed</Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: '#E3F2FD' }]}>
                  <MaterialCommunityIcons name="clock-outline" size={24} color="#2196F3" />
                  <Text style={styles.statValue}>{analytics.revenue.summary.activeBookings}</Text>
                  <Text style={styles.statLabel}>Active</Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: '#FFF3E0' }]}>
                  <MaterialCommunityIcons name="timer-sand" size={24} color="#FF9800" />
                  <Text style={styles.statValue}>{analytics.revenue.summary.pendingBookings}</Text>
                  <Text style={styles.statLabel}>Pending</Text>
                </View>
              </View>
            </View>
          )}

          {/* Active Rentals */}
          {analytics?.activeRentals && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Active Rentals</Text>
              <View style={styles.activeRentalsCard}>
                <View style={styles.activeRentalsHeader}>
                  <View>
                    <Text style={styles.activeRentalsValue}>{analytics.activeRentals.totalActive}</Text>
                    <Text style={styles.activeRentalsLabel}>Currently Active</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.activeRentalsValue}>
                      {analytics.activeRentals.averageDuration.toFixed(1)} days
                    </Text>
                    <Text style={styles.activeRentalsLabel}>Avg Duration</Text>
                  </View>
                </View>

                <View style={styles.categoryBreakdown}>
                  <Text style={styles.categoryTitle}>By Category:</Text>
                  {Object.entries(analytics.activeRentals.byCategory).map(([category, data]) => (
                    <View key={category} style={styles.categoryRow}>
                      <Text style={styles.categoryName}>{category.replace('_', ' ')}</Text>
                      <View style={styles.categoryStats}>
                        <Text style={styles.categoryCount}>{data.count} rentals</Text>
                        <Text style={styles.categoryRevenue}>{data.totalRevenue.toFixed(2)} ETB</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          )}

          {/* Vendor Performance */}
          {analytics?.vendorPerformance && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Top Performing Vendors</Text>
              {analytics.vendorPerformance.topPerformers.slice(0, 5).map((vendor, index) => (
                <View key={vendor.vendorId} style={styles.vendorCard}>
                  <View style={styles.vendorRank}>
                    <Text style={styles.vendorRankText}>#{index + 1}</Text>
                  </View>
                  <View style={styles.vendorInfo}>
                    <Text style={styles.vendorName}>{vendor.vendorName}</Text>
                    <Text style={styles.vendorStats}>
                      {vendor.completedBookings} bookings • {vendor.completionRate.toFixed(1)}% completion
                    </Text>
                  </View>
                  <View style={styles.vendorRevenue}>
                    <Text style={styles.vendorRevenueValue}>{vendor.totalRevenue.toFixed(0)} ETB</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Corporate Usage */}
          {analytics?.corporateUsage && analytics.corporateUsage.summary.totalCorporateAccounts > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Corporate Usage</Text>
              <View style={styles.corporateCard}>
                <View style={styles.corporateStats}>
                  <View style={styles.corporateStatItem}>
                    <Text style={styles.corporateStatValue}>
                      {analytics.corporateUsage.summary.totalCorporateAccounts}
                    </Text>
                    <Text style={styles.corporateStatLabel}>Accounts</Text>
                  </View>
                  <View style={styles.corporateStatItem}>
                    <Text style={styles.corporateStatValue}>
                      {analytics.corporateUsage.summary.totalCorporateBookings}
                    </Text>
                    <Text style={styles.corporateStatLabel}>Bookings</Text>
                  </View>
                  <View style={styles.corporateStatItem}>
                    <Text style={[styles.corporateStatValue, { color: '#4CAF50' }]}>
                      {analytics.corporateUsage.summary.totalCorporateRevenue.toFixed(0)} ETB
                    </Text>
                    <Text style={styles.corporateStatLabel}>Revenue</Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* Commission Summary */}
          {analytics?.commission && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Commission Summary</Text>
              <View style={styles.commissionCard}>
                <View style={styles.commissionRow}>
                  <MaterialCommunityIcons name="cash-multiple" size={32} color="#FF9800" />
                  <View style={styles.commissionInfo}>
                    <Text style={styles.commissionValue}>
                      {analytics.commission.summary.totalCommission.toFixed(2)} ETB
                    </Text>
                    <Text style={styles.commissionLabel}>Total Platform Commission</Text>
                    <Text style={styles.commissionSubtext}>
                      From {analytics.commission.summary.totalBookings} completed bookings
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F7F7' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  errorText: { fontSize: 16, color: '#666', marginTop: 16 },
  header: { height: Platform.OS === 'ios' ? 100 : 80, zIndex: 10, ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 2 }, android: { elevation: 4 } }) },
  headerGradient: { flex: 1, justifyContent: 'flex-end', paddingBottom: 10 },
  headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: 'white' },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  refreshButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  dateRangeContainer: { backgroundColor: 'white', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#E0E0E0' },
  dateRangeScroll: { paddingHorizontal: 16, gap: 8 },
  dateRangeButton: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F5F5F5', borderWidth: 1, borderColor: '#E0E0E0' },
  dateRangeButtonActive: { backgroundColor: '#FF9800', borderColor: '#FF9800' },
  dateRangeText: { fontSize: 13, fontWeight: '600', color: '#666' },
  dateRangeTextActive: { color: 'white' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, fontSize: 14, color: '#666' },
  scrollContent: { padding: 16, paddingBottom: 40 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#333', marginBottom: 12 },
  revenueCard: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 },
  revenueRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  revenueLabel: { fontSize: 14, color: '#666' },
  revenueValue: { fontSize: 14, fontWeight: '600', color: '#333' },
  revenueHighlight: { borderTopWidth: 2, borderTopColor: '#F0F0F0', paddingTop: 12, marginTop: 8, marginBottom: 0 },
  revenueLabelBold: { fontSize: 15, fontWeight: '700', color: '#333' },
  revenueValueBold: { fontSize: 16, fontWeight: '700', color: '#FF9800' },
  statsGrid: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1, borderRadius: 12, padding: 12, alignItems: 'center', elevation: 2 },
  statValue: { fontSize: 20, fontWeight: 'bold', color: '#333', marginTop: 4 },
  statLabel: { fontSize: 11, color: '#666', marginTop: 2 },
  activeRentalsCard: { backgroundColor: 'white', borderRadius: 12, padding: 16, elevation: 2 },
  activeRentalsHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  activeRentalsValue: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  activeRentalsLabel: { fontSize: 12, color: '#666', marginTop: 4 },
  categoryBreakdown: {},
  categoryTitle: { fontSize: 14, fontWeight: '700', color: '#333', marginBottom: 12 },
  categoryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  categoryName: { fontSize: 13, color: '#666', textTransform: 'capitalize' },
  categoryStats: { flexDirection: 'row', gap: 12 },
  categoryCount: { fontSize: 13, fontWeight: '600', color: '#333' },
  categoryRevenue: { fontSize: 13, fontWeight: '600', color: '#FF9800' },
  vendorCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', borderRadius: 12, padding: 12, marginBottom: 8, elevation: 2 },
  vendorRank: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#FF9800', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  vendorRankText: { fontSize: 14, fontWeight: 'bold', color: 'white' },
  vendorInfo: { flex: 1 },
  vendorName: { fontSize: 14, fontWeight: '700', color: '#333' },
  vendorStats: { fontSize: 11, color: '#666', marginTop: 2 },
  vendorRevenue: { alignItems: 'flex-end' },
  vendorRevenueValue: { fontSize: 16, fontWeight: '700', color: '#4CAF50' },
  corporateCard: { backgroundColor: 'white', borderRadius: 12, padding: 16, elevation: 2 },
  corporateStats: { flexDirection: 'row', justifyContent: 'space-around' },
  corporateStatItem: { alignItems: 'center' },
  corporateStatValue: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  corporateStatLabel: { fontSize: 11, color: '#666', marginTop: 4 },
  commissionCard: { backgroundColor: '#FFF8E0', borderRadius: 12, padding: 16, elevation: 2, borderWidth: 2, borderColor: '#FF9800' },
  commissionRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  commissionInfo: { flex: 1 },
  commissionValue: { fontSize: 24, fontWeight: 'bold', color: '#FF9800' },
  commissionLabel: { fontSize: 13, color: '#666', marginTop: 4 },
  commissionSubtext: { fontSize: 11, color: '#999', marginTop: 2 },
});

export default AnalyticsDashboardScreen;
