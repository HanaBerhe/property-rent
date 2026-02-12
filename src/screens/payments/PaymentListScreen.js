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

const PaymentListScreen = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector(state => state.user);
  
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // Fetch payments from database
  const fetchPayments = useCallback(async () => {
    if (!userInfo?.id) return;

    try {
      setLoading(true);
      setError(null);

      // Query payments table with proper relationships
      const { data, error: fetchError } = await supabase
        .from('payments')
        .select(`
          *,
          booking:bookings(
            id,
            start_date,
            end_date,
            equipment:equipment(title, category)
          ),
          payer:profiles!payments_payer_id_fkey(full_name, business_name),
          receiver:profiles!payments_receiver_id_fkey(full_name, business_name)
        `)
        .or(`payer_id.eq.${userInfo.id},receiver_id.eq.${userInfo.id}`)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;

      setPayments(data || []);
    } catch (err) {
      console.error('Fetch payments error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userInfo]);

  useFocusEffect(
    useCallback(() => {
      fetchPayments();
    }, [fetchPayments])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPayments();
    setRefreshing(false);
  };

  const formatCurrency = (amount) => {
    return `${parseFloat(amount).toFixed(2)} ETB`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getStatusColor = (status) => {
    const statusColors = {
      pending: '#FFA000',
      completed: '#4CAF50',
      failed: '#F44336',
      refunded: '#9E9E9E',
    };
    return statusColors[status] || '#9E9E9E';
  };

  const renderPaymentItem = ({ item }) => {
    // Database fields from payments table
    const isReceiver = userInfo?.id === item.receiver_id;
    const otherParty = isReceiver ? item.payer : item.receiver;
    const equipmentTitle = item.booking?.equipment?.title || 'Unknown Equipment';

    return (
      <TouchableOpacity 
        style={styles.paymentCard}
        onPress={() => navigation.navigate('PaymentDetails', { paymentId: item.id })}
      >
        <View style={styles.cardHeader}>
          <View style={styles.headerLeft}>
            <MaterialCommunityIcons 
              name={isReceiver ? "arrow-down-circle" : "arrow-up-circle"} 
              size={24} 
              color={isReceiver ? '#4CAF50' : '#FF9800'} 
            />
            <View style={styles.headerInfo}>
              <Text style={styles.paymentTitle} numberOfLines={1}>
                {equipmentTitle}
              </Text>
              <Text style={styles.paymentSubtitle}>
                {isReceiver ? 'Received from' : 'Paid to'} {otherParty?.business_name || otherParty?.full_name || 'Unknown'}
              </Text>
            </View>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.paymentDetails}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Amount:</Text>
            <Text style={styles.detailValue}>{formatCurrency(item.amount)}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Method:</Text>
            <Text style={styles.detailValue}>{item.payment_method?.replace('_', ' ')}</Text>
          </View>
          
          {item.paid_at && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Paid on:</Text>
              <Text style={styles.detailValue}>{formatDate(item.paid_at)}</Text>
            </View>
          )}
          
          {item.transaction_id && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Transaction ID:</Text>
              <Text style={styles.detailValue} numberOfLines={1}>{item.transaction_id}</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  if (!userInfo?.id) {
    return (
      <View style={styles.centerContainer}>
        <View style={styles.emptyIconContainer}>
          <MaterialCommunityIcons name="lock-outline" size={64} color="#CCC" />
        </View>
        <Text style={styles.messageText}>Please login to view payments.</Text>
        <TouchableOpacity 
          style={styles.loginButton}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.loginButtonText}>Login</Text>
        </TouchableOpacity>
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
            <Text style={styles.headerTitle}>Payments</Text>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      {/* Content */}
      <View style={styles.contentContainer}>
        {loading && !refreshing ? (
          <View style={styles.centerContent}>
            <ActivityIndicator size="large" color="#FF9800" />
            <Text style={styles.loadingText}>Loading payments...</Text>
          </View>
        ) : error ? (
          <View style={styles.centerContent}>
            <MaterialCommunityIcons name="alert-circle-outline" size={48} color={colors.danger} />
            <Text style={styles.errorText}>Could not load payments</Text>
            <TouchableOpacity style={styles.retryButton} onPress={fetchPayments}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : payments.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconContainer}>
              <MaterialCommunityIcons name="cash-multiple" size={64} color="#CCC" />
            </View>
            <Text style={styles.emptyText}>No Payments Found</Text>
            <Text style={styles.emptySubtext}>
              Your payment history will appear here.
            </Text>
          </View>
        ) : (
          <FlatList
            data={payments}
            renderItem={renderPaymentItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContent}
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
        )}
      </View>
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
    backgroundColor: '#F5F5F5',
    padding: 20,
  },
  header: {
    height: Platform.OS === 'ios' ? 100 : 80,
    zIndex: 10,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 2 },
      android: { elevation: 4 },
      web: { boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)' },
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
  contentContainer: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 30,
  },
  paymentCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerInfo: {
    marginLeft: 12,
    flex: 1,
  },
  paymentTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 2,
  },
  paymentSubtitle: {
    fontSize: 12,
    color: colors.gray,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  statusText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
  },
  paymentDetails: {
    padding: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 13,
    color: colors.gray,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    textTransform: 'capitalize',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 12,
    color: '#666',
  },
  errorText: {
    color: colors.danger,
    marginTop: 12,
    marginBottom: 20,
    fontSize: 16,
  },
  retryButton: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
  },
  retryButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
  messageText: {
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  loginButton: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 20,
  },
  loginButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default PaymentListScreen;
