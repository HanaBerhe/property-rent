import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { getCorporateAccount, getBillingSummary, getCorporateBookings } from '../../api/supabase/corporate.service';

const CorporateDashboardScreen = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector((state) => state.user);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [corporateAccount, setCorporateAccount] = useState(null);
  const [billingSummary, setBillingSummary] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Load corporate account
      const accountResult = await getCorporateAccount(userInfo.id);
      if (accountResult.success) {
        setCorporateAccount(accountResult.account);

        // Load billing summary
        const summaryResult = await getBillingSummary(accountResult.account.id);
        if (summaryResult.success) {
          setBillingSummary(summaryResult.summary);
        }
      }

      // Load recent bookings
      const bookingsResult = await getCorporateBookings(userInfo.id, { limit: 5 });
      if (bookingsResult.success) {
        setRecentBookings(bookingsResult.bookings);
      }
    } catch (error) {
      console.error('Load dashboard error:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF9800" />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  if (!corporateAccount) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <LinearGradient colors={['#263238', '#37474F']} style={styles.headerGradient}>
            <View style={styles.headerContent}>
              <Text style={styles.headerTitle}>Corporate Dashboard</Text>
            </View>
          </LinearGradient>
        </View>

        <View style={styles.noCorporateContainer}>
          <MaterialCommunityIcons name="office-building" size={64} color="#CCC" />
          <Text style={styles.noCorporateTitle}>No Corporate Account</Text>
          <Text style={styles.noCorporateSubtitle}>
            Register for a corporate account to access bulk rentals and special pricing
          </Text>
          <TouchableOpacity
            style={styles.registerButton}
            onPress={() => navigation.navigate('CorporateRegistration')}
          >
            <Text style={styles.registerButtonText}>Register Corporate Account</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const availableCredit = billingSummary 
    ? billingSummary.availableCredit 
    : 0;
  const creditUtilization = billingSummary 
    ? (billingSummary.currentBalance / billingSummary.creditLimit) * 100 
    : 0;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <LinearGradient colors={['#263238', '#37474F']} style={styles.headerGradient}>
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.headerTitle}>Corporate Dashboard</Text>
              <Text style={styles.headerSubtitle}>{corporateAccount.company_name}</Text>
            </View>
            <TouchableOpacity onPress={onRefresh}>
              <MaterialCommunityIcons name="refresh" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF9800']} />
        }
      >
        {/* Credit Overview - UC-21 */}
        <View style={styles.creditCard}>
          <View style={styles.creditHeader}>
            <Text style={styles.creditTitle}>Credit Facility</Text>
            <View style={[styles.statusBadge, { backgroundColor: corporateAccount.is_active ? '#4CAF50' : '#F44336' }]}>
              <Text style={styles.statusText}>{corporateAccount.is_active ? 'Active' : 'Inactive'}</Text>
            </View>
          </View>

          <View style={styles.creditAmounts}>
            <View style={styles.creditAmountItem}>
              <Text style={styles.creditAmountLabel}>Credit Limit</Text>
              <Text style={styles.creditAmountValue}>
                {billingSummary?.creditLimit.toFixed(2) || '0.00'} ETB
              </Text>
            </View>
            <View style={styles.creditAmountItem}>
              <Text style={styles.creditAmountLabel}>Available</Text>
              <Text style={[styles.creditAmountValue, { color: '#4CAF50' }]}>
                {availableCredit.toFixed(2)} ETB
              </Text>
            </View>
          </View>

          <View style={styles.creditBar}>
            <View style={[styles.creditBarFill, { width: `${Math.min(creditUtilization, 100)}%` }]} />
          </View>
          <Text style={styles.creditBarText}>
            {creditUtilization.toFixed(1)}% utilized
          </Text>

          <View style={styles.creditDetails}>
            <View style={styles.creditDetailRow}>
              <Text style={styles.creditDetailLabel}>Billing Cycle:</Text>
              <Text style={styles.creditDetailValue}>{corporateAccount.billing_cycle}</Text>
            </View>
            <View style={styles.creditDetailRow}>
              <Text style={styles.creditDetailLabel}>Payment Terms:</Text>
              <Text style={styles.creditDetailValue}>{corporateAccount.payment_terms} days</Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('BulkRental')}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#E3F2FD' }]}>
              <MaterialCommunityIcons name="package-variant-closed" size={32} color="#2196F3" />
            </View>
            <Text style={styles.actionTitle}>Bulk Rental</Text>
            <Text style={styles.actionSubtitle}>Request multiple items</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('CorporateBookings')}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#FFF3E0' }]}>
              <MaterialCommunityIcons name="calendar-check" size={32} color="#FF9800" />
            </View>
            <Text style={styles.actionTitle}>My Bookings</Text>
            <Text style={styles.actionSubtitle}>View all rentals</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('CorporateInvoices')}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#F3E5F5' }]}>
              <MaterialCommunityIcons name="file-document" size={32} color="#9C27B0" />
            </View>
            <Text style={styles.actionTitle}>Invoices</Text>
            <Text style={styles.actionSubtitle}>Billing history</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('CorporateContracts')}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#E8F5E9' }]}>
              <MaterialCommunityIcons name="file-sign" size={32} color="#4CAF50" />
            </View>
            <Text style={styles.actionTitle}>Contracts</Text>
            <Text style={styles.actionSubtitle}>Special rates</Text>
          </TouchableOpacity>
        </View>

        {/* Billing Summary */}
        {billingSummary && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Billing Summary</Text>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total Bookings:</Text>
              <Text style={styles.summaryValue}>{billingSummary.totalBookings}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Active Rentals:</Text>
              <Text style={styles.summaryValue}>{billingSummary.activeBookings}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total Spent:</Text>
              <Text style={styles.summaryValue}>{billingSummary.totalSpent.toFixed(2)} ETB</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total Paid:</Text>
              <Text style={[styles.summaryValue, { color: '#4CAF50' }]}>
                {billingSummary.totalPaid.toFixed(2)} ETB
              </Text>
            </View>
            <View style={[styles.summaryRow, styles.summaryHighlight]}>
              <Text style={styles.summaryLabelBold}>Outstanding:</Text>
              <Text style={[styles.summaryValueBold, { color: '#F44336' }]}>
                {billingSummary.outstandingAmount.toFixed(2)} ETB
              </Text>
            </View>
          </View>
        )}

        {/* Recent Bookings */}
        <View style={styles.recentCard}>
          <View style={styles.recentHeader}>
            <Text style={styles.recentTitle}>Recent Bookings</Text>
            <TouchableOpacity onPress={() => navigation.navigate('CorporateBookings')}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          {recentBookings.length > 0 ? (
            recentBookings.slice(0, 3).map((booking) => (
              <TouchableOpacity
                key={booking.id}
                style={styles.bookingItem}
                onPress={() => navigation.navigate('BookingDetails', { bookingId: booking.id })}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.bookingTitle}>{booking.equipment?.title}</Text>
                  <Text style={styles.bookingDate}>
                    {new Date(booking.start_date).toLocaleDateString()} - {new Date(booking.end_date).toLocaleDateString()}
                  </Text>
                </View>
                <View style={[styles.bookingStatus, { backgroundColor: getStatusColor(booking.status) }]}>
                  <Text style={styles.bookingStatusText}>{booking.status}</Text>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <Text style={styles.noBookingsText}>No recent bookings</Text>
          )}
        </View>

      </ScrollView>
    </View>
  );
};

const getStatusColor = (status) => {
  const colors = {
    pending: '#FFA726',
    approved: '#66BB6A',
    active: '#42A5F5',
    completed: '#9E9E9E',
    cancelled: '#EF5350',
    rejected: '#F44336',
  };
  return colors[status] || '#9E9E9E';
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F7F7',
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
    paddingBottom: 15,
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 80,
  },
  creditCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8 },
      android: { elevation: 4 },
    }),
  },
  creditHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  creditTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '700',
  },
  creditAmounts: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  creditAmountItem: {
    flex: 1,
  },
  creditAmountLabel: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  creditAmountValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
  },
  creditBar: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  creditBarFill: {
    height: '100%',
    backgroundColor: '#FF9800',
  },
  creditBarText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
    marginBottom: 16,
  },
  creditDetails: {
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 16,
  },
  creditDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  creditDetailLabel: {
    fontSize: 14,
    color: '#666',
  },
  creditDetailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
    gap: 12,
  },
  actionCard: {
    width: '48%',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4 },
      android: { elevation: 2 },
    }),
  },
  actionIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  summaryCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4 },
      android: { elevation: 2 },
    }),
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  summaryHighlight: {
    borderTopWidth: 2,
    borderTopColor: '#F0F0F0',
    paddingTop: 12,
    marginTop: 8,
  },
  summaryLabelBold: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  summaryValueBold: {
    fontSize: 18,
    fontWeight: '700',
  },
  recentCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4 },
      android: { elevation: 2 },
    }),
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  recentTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  viewAllText: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '600',
  },
  bookingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  bookingTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  bookingDate: {
    fontSize: 12,
    color: '#666',
  },
  bookingStatus: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  bookingStatusText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  noBookingsText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    paddingVertical: 20,
  },
  noCorporateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  noCorporateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
  },
  noCorporateSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 32,
  },
  registerButton: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 25,
  },
  registerButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default CorporateDashboardScreen;
