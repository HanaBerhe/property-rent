import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, typography, spacing } from '../../themes';
import { supabase } from '../../api/supabase/client';

const PaymentDetailsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { paymentId } = route.params;
  const { userInfo } = useSelector(state => state.user);
  
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadPaymentDetails = useCallback(async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('payments')
        .select(`
          *,
          booking:booking_id (
            id,
            start_date,
            end_date,
            total_amount,
            equipment:equipment_id (
              title,
              category
            )
          ),
          payer:payer_id (
            full_name,
            email,
            phone
          ),
          receiver:receiver_id (
            full_name,
            email,
            phone,
            business_name
          )
        `)
        .eq('id', paymentId)
        .single();

      if (error) throw error;

      setPayment(data);
    } catch (error) {
      console.error('Load payment details error:', error);
      Alert.alert('Error', 'Failed to load payment details');
    } finally {
      setLoading(false);
    }
  }, [paymentId]);

  useFocusEffect(
    useCallback(() => {
      loadPaymentDetails();
    }, [loadPaymentDetails])
  );

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 2
    }).format(amount || 0);
  };

  const getStatusColor = (status) => {
    const statusColors = {
      pending: '#FF9800',
      completed: '#4CAF50',
      failed: '#F44336',
      refunded: '#9C27B0',
    };
    return statusColors[status] || '#9E9E9E';
  };

  const getPaymentMethodIcon = (method) => {
    const icons = {
      cash: 'cash',
      bank_transfer: 'bank-transfer',
      mobile_money: 'cellphone',
      chapa: 'credit-card',
      telebirr: 'cellphone-wireless',
      cbe_birr: 'bank',
    };
    return icons[method] || 'cash-multiple';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF9800" />
        <Text style={styles.loadingText}>Loading payment details...</Text>
      </View>
    );
  }

  if (!payment) {
    return (
      <View style={styles.centerContainer}>
        <MaterialCommunityIcons name="alert-circle" size={64} color="#CCC" />
        <Text style={styles.errorText}>Payment not found</Text>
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
            <Text style={styles.headerTitle}>Payment Details</Text>
            <View style={{ width: 40 }} />
          </View>
        </LinearGradient>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Status Card */}
        <View style={styles.statusCard}>
          <View style={[styles.statusIcon, { backgroundColor: getStatusColor(payment.status) + '20' }]}>
            <MaterialCommunityIcons 
              name={payment.status === 'completed' ? 'check-circle' : payment.status === 'failed' ? 'close-circle' : 'clock'}
              size={48} 
              color={getStatusColor(payment.status)} 
            />
          </View>
          <Text style={styles.amountText}>{formatCurrency(payment.amount)}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(payment.status) }]}>
            <Text style={styles.statusText}>{payment.status.toUpperCase()}</Text>
          </View>
        </View>

        {/* Payment Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Information</Text>
          
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="identifier" size={20} color={colors.gray} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Payment ID</Text>
              <Text style={styles.infoValue}>{payment.id.substring(0, 8)}...</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <MaterialCommunityIcons name={getPaymentMethodIcon(payment.payment_method)} size={20} color={colors.gray} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Payment Method</Text>
              <Text style={styles.infoValue}>{payment.payment_method.replace('_', ' ').toUpperCase()}</Text>
            </View>
          </View>

          {payment.transaction_id && (
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="barcode" size={20} color={colors.gray} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Transaction ID</Text>
                <Text style={styles.infoValue}>{payment.transaction_id}</Text>
              </View>
            </View>
          )}

          {payment.reference_number && (
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="file-document" size={20} color={colors.gray} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Reference Number</Text>
                <Text style={styles.infoValue}>{payment.reference_number}</Text>
              </View>
            </View>
          )}

          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="calendar" size={20} color={colors.gray} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Created At</Text>
              <Text style={styles.infoValue}>{formatDate(payment.created_at)}</Text>
            </View>
          </View>

          {payment.paid_at && (
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="check-circle" size={20} color={colors.gray} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Paid At</Text>
                <Text style={styles.infoValue}>{formatDate(payment.paid_at)}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Payer Information */}
        {payment.payer && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payer Information</Text>
            
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="account" size={20} color={colors.gray} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Name</Text>
                <Text style={styles.infoValue}>{payment.payer.full_name}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="email" size={20} color={colors.gray} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Email</Text>
                <Text style={styles.infoValue}>{payment.payer.email}</Text>
              </View>
            </View>

            {payment.payer.phone && (
              <View style={styles.infoRow}>
                <MaterialCommunityIcons name="phone" size={20} color={colors.gray} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Phone</Text>
                  <Text style={styles.infoValue}>{payment.payer.phone}</Text>
                </View>
              </View>
            )}
          </View>
        )}

        {/* Receiver Information */}
        {payment.receiver && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Receiver Information</Text>
            
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="account" size={20} color={colors.gray} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Name</Text>
                <Text style={styles.infoValue}>{payment.receiver.full_name}</Text>
              </View>
            </View>

            {payment.receiver.business_name && (
              <View style={styles.infoRow}>
                <MaterialCommunityIcons name="store" size={20} color={colors.gray} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Business</Text>
                  <Text style={styles.infoValue}>{payment.receiver.business_name}</Text>
                </View>
              </View>
            )}

            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="email" size={20} color={colors.gray} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Email</Text>
                <Text style={styles.infoValue}>{payment.receiver.email}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Booking Information */}
        {payment.booking && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Related Booking</Text>
            
            {payment.booking.equipment && (
              <View style={styles.infoRow}>
                <MaterialCommunityIcons name="truck" size={20} color={colors.gray} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Equipment</Text>
                  <Text style={styles.infoValue}>{payment.booking.equipment.title}</Text>
                </View>
              </View>
            )}

            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="calendar-range" size={20} color={colors.gray} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Rental Period</Text>
                <Text style={styles.infoValue}>
                  {new Date(payment.booking.start_date).toLocaleDateString()} - {new Date(payment.booking.end_date).toLocaleDateString()}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.viewBookingButton}
              onPress={() => navigation.navigate('BookingDetails', { bookingId: payment.booking_id })}
            >
              <Text style={styles.viewBookingText}>View Booking Details</Text>
              <MaterialCommunityIcons name="arrow-right" size={20} color="#FF9800" />
            </TouchableOpacity>
          </View>
        )}

        {payment.notes && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Text style={styles.notesText}>{payment.notes}</Text>
          </View>
        )}

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: colors.gray,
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
  scrollView: {
    flex: 1,
    padding: 16,
  },
  statusCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statusIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  amountText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: 'white',
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    gap: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 13,
    color: colors.gray,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 15,
    color: '#333',
    fontWeight: '600',
  },
  viewBookingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
    gap: 8,
  },
  viewBookingText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF9800',
  },
  notesText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});

export default PaymentDetailsScreen;
