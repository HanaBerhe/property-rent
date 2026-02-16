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
  Alert,
  TextInput,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { format } from 'date-fns';

import { getAllPayments, updatePaymentStatus } from '../../api/supabase/admin.service';

const PaymentOversightScreen = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector((state) => state.user);

  const [payments, setPayments] = useState([]);
  const [filteredPayments, setFilteredPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    totalAmount: 0,
    platformCommission: 0,
  });

  const loadPayments = useCallback(async () => {
    try {
      setLoading(true);

      const result = await getAllPayments({});

      if (result.success) {
        const paymentsData = result.payments || [];
        setPayments(paymentsData);
        setFilteredPayments(paymentsData);

        // Calculate stats
        const totalAmount = paymentsData
          .filter(p => p.status === 'completed')
          .reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);
        
        const platformCommission = totalAmount * 0.05; // 5% platform fee

        setStats({
          total: paymentsData.length,
          completed: paymentsData.filter(p => p.status === 'completed').length,
          pending: paymentsData.filter(p => p.status === 'pending').length,
          totalAmount,
          platformCommission,
        });
      } else {
        Alert.alert('Error', result.error);
      }
    } catch (error) {
      console.error('Load payments error:', error);
      Alert.alert('Error', 'Failed to load payments');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadPayments();
    }, [loadPayments])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPayments();
    setRefreshing(false);
  };

  const applyFilters = useCallback(() => {
    let filtered = [...payments];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(payment =>
        payment.payer?.full_name?.toLowerCase().includes(query) ||
        payment.receiver?.full_name?.toLowerCase().includes(query) ||
        payment.booking?.equipment?.title?.toLowerCase().includes(query)
      );
    }

    // Status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(payment => payment.status === filterStatus);
    }

    setFilteredPayments(filtered);
  }, [payments, searchQuery, filterStatus]);

  React.useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  const handleUpdateStatus = async (paymentId, newStatus) => {
    try {
      const result = await updatePaymentStatus(paymentId, newStatus, userInfo.id, 'Status updated by admin');
      if (result.success) {
        Alert.alert('Success', 'Payment status updated');
        loadPayments();
      } else {
        Alert.alert('Error', result.error);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update payment status');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#FF9800',
      completed: '#4CAF50',
      failed: '#F44336',
      refunded: '#9E9E9E',
    };
    return colors[status] || '#9E9E9E';
  };

  const renderPaymentItem = ({ item }) => (
    <View style={styles.paymentCard}>
      <View style={styles.paymentHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.paymentTitle}>
            {item.booking?.equipment?.title || 'Payment'}
          </Text>
          <Text style={styles.paymentSubtitle}>
            {item.payer?.full_name} → {item.receiver?.full_name}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.paymentDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Amount:</Text>
          <Text style={styles.detailValue}>{parseFloat(item.amount).toFixed(2)} ETB</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Commission (5%):</Text>
          <Text style={[styles.detailValue, { color: '#FF9800' }]}>
            {(parseFloat(item.amount) * 0.05).toFixed(2)} ETB
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Method:</Text>
          <Text style={styles.detailValue}>
            {item.payment_method?.replace('_', ' ') || 'N/A'}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Date:</Text>
          <Text style={styles.detailValue}>
            {format(new Date(item.created_at), 'MMM dd, yyyy')}
          </Text>
        </View>
      </View>

      {item.status === 'pending' && (
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: '#4CAF50' }]}
            onPress={() => {
              Alert.alert(
                'Confirm Payment',
                'Mark this payment as completed?',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Confirm', onPress: () => handleUpdateStatus(item.id, 'completed') }
                ]
              );
            }}
          >
            <MaterialCommunityIcons name="check" size={16} color="white" />
            <Text style={styles.actionButtonText}>Confirm</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: '#F44336' }]}
            onPress={() => {
              Alert.alert(
                'Mark as Failed',
                'Mark this payment as failed?',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Confirm', onPress: () => handleUpdateStatus(item.id, 'failed') }
                ]
              );
            }}
          >
            <MaterialCommunityIcons name="close" size={16} color="white" />
            <Text style={styles.actionButtonText}>Failed</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  if (userInfo?.role !== 'admin') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <LinearGradient colors={['#263238', '#37474F']} style={styles.headerGradient}>
            <View style={styles.headerContent}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Payment Oversight</Text>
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
            <Text style={styles.headerTitle}>Payment Oversight</Text>
            <TouchableOpacity onPress={onRefresh} style={styles.refreshButton}>
              <MaterialCommunityIcons name="refresh" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={[styles.statCard, { backgroundColor: '#E3F2FD' }]}>
          <MaterialCommunityIcons name="cash-multiple" size={24} color="#2196F3" />
          <Text style={styles.statValue}>{stats.total}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#E8F5E9' }]}>
          <MaterialCommunityIcons name="check-circle" size={24} color="#4CAF50" />
          <Text style={styles.statValue}>{stats.completed}</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#FFF3E0' }]}>
          <MaterialCommunityIcons name="clock-outline" size={24} color="#FF9800" />
          <Text style={styles.statValue}>{stats.pending}</Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
      </View>

      {/* Revenue Card */}
      <View style={styles.revenueCard}>
        <View style={styles.revenueRow}>
          <Text style={styles.revenueLabel}>Total Transactions:</Text>
          <Text style={styles.revenueValue}>{stats.totalAmount.toFixed(2)} ETB</Text>
        </View>
        <View style={[styles.revenueRow, styles.revenueHighlight]}>
          <Text style={styles.revenueLabelBold}>Platform Commission (5%):</Text>
          <Text style={styles.revenueValueBold}>{stats.platformCommission.toFixed(2)} ETB</Text>
        </View>
      </View>

      {/* Search and Filters */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <MaterialCommunityIcons name="magnify" size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search payments..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#666"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <MaterialCommunityIcons name="close-circle" size={20} color="#666" />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.filterRow}>
          <TouchableOpacity
            style={[styles.filterChip, filterStatus === 'all' && styles.filterChipActive]}
            onPress={() => setFilterStatus('all')}
          >
            <Text style={[styles.filterChipText, filterStatus === 'all' && styles.filterChipTextActive]}>
              All
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterChip, filterStatus === 'pending' && styles.filterChipActive]}
            onPress={() => setFilterStatus('pending')}
          >
            <Text style={[styles.filterChipText, filterStatus === 'pending' && styles.filterChipTextActive]}>
              Pending
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterChip, filterStatus === 'completed' && styles.filterChipActive]}
            onPress={() => setFilterStatus('completed')}
          >
            <Text style={[styles.filterChipText, filterStatus === 'completed' && styles.filterChipTextActive]}>
              Completed
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterChip, filterStatus === 'failed' && styles.filterChipActive]}
            onPress={() => setFilterStatus('failed')}
          >
            <Text style={[styles.filterChipText, filterStatus === 'failed' && styles.filterChipTextActive]}>
              Failed
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF9800" />
          <Text style={styles.loadingText}>Loading payments...</Text>
        </View>
      ) : filteredPayments.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="cash-remove" size={64} color="#CCC" />
          <Text style={styles.emptyTitle}>No Payments Found</Text>
          <Text style={styles.emptySubtitle}>
            {searchQuery || filterStatus !== 'all' ? 'Try adjusting your filters' : 'Payments will appear here'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredPayments}
          renderItem={renderPaymentItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF9800']} />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  errorText: { fontSize: 16, color: '#666', marginTop: 16 },
  header: { height: Platform.OS === 'ios' ? 100 : 80, zIndex: 10, ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 2 }, android: { elevation: 4 } }) },
  headerGradient: { flex: 1, justifyContent: 'flex-end', paddingBottom: 10 },
  headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: 'white' },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  refreshButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  statsContainer: { flexDirection: 'row', padding: 16, gap: 10 },
  statCard: { flex: 1, borderRadius: 12, padding: 12, alignItems: 'center', elevation: 2 },
  statValue: { fontSize: 20, fontWeight: 'bold', color: '#333', marginTop: 4 },
  statLabel: { fontSize: 10, color: '#666', marginTop: 2 },
  revenueCard: { backgroundColor: '#FFF8E0', marginHorizontal: 16, marginBottom: 16, borderRadius: 12, padding: 16, borderWidth: 2, borderColor: '#FF9800' },
  revenueRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  revenueLabel: { fontSize: 14, color: '#666' },
  revenueValue: { fontSize: 14, fontWeight: '600', color: '#333' },
  revenueHighlight: { borderTopWidth: 2, borderTopColor: '#FF9800', paddingTop: 12, marginTop: 8, marginBottom: 0 },
  revenueLabelBold: { fontSize: 16, fontWeight: '700', color: '#333' },
  revenueValueBold: { fontSize: 18, fontWeight: '700', color: '#FF9800' },
  searchContainer: { paddingHorizontal: 16, paddingBottom: 12 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 12, elevation: 1 },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 14, color: '#333' },
  filterRow: { flexDirection: 'row', gap: 8 },
  filterChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: 'white', borderWidth: 1, borderColor: '#E0E0E0' },
  filterChipActive: { backgroundColor: '#FF9800', borderColor: '#FF9800' },
  filterChipText: { fontSize: 12, color: '#666' },
  filterChipTextActive: { color: 'white', fontWeight: 'bold' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, fontSize: 14, color: '#666' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginTop: 16 },
  emptySubtitle: { fontSize: 14, color: '#666', marginTop: 8, textAlign: 'center' },
  listContainer: { padding: 16, paddingBottom: 30 },
  paymentCard: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 },
  paymentHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  paymentTitle: { fontSize: 16, fontWeight: '700', color: '#333' },
  paymentSubtitle: { fontSize: 13, color: '#666', marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
  statusText: { color: 'white', fontSize: 10, fontWeight: 'bold' },
  paymentDetails: { borderTopWidth: 1, borderTopColor: '#F0F0F0', paddingTop: 12, marginBottom: 12 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  detailLabel: { fontSize: 13, color: '#666' },
  detailValue: { fontSize: 13, fontWeight: '600', color: '#333' },
  actionButtons: { flexDirection: 'row', gap: 8, marginTop: 8 },
  actionButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 8, gap: 6 },
  actionButtonText: { color: 'white', fontSize: 13, fontWeight: '700' },
});

export default PaymentOversightScreen;
