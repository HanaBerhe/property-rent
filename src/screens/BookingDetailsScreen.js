import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
  RefreshControl,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';
import { colors, typography, spacing } from '../themes';
import Button from '../components/ui/Button';
import StatusBadge from '../components/common/StatusBadge';
import { BookingService, PaymentService } from '../api';
import { handleError, showSuccess } from '../utils/errorHandler';

const BookingDetailsScreen = ({ route, navigation }) => {
  const { bookingId } = route.params;
  const { userInfo } = useSelector((state) => state.user);

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadBookingDetails();
  }, [bookingId]);

  const loadBookingDetails = async () => {
    try {
      setLoading(true);
      const result = await BookingService.getBookingById(bookingId);

      if (result.success) {
        setBooking(result.booking);
      } else {
        handleError(result.error || 'Failed to load booking details');
      }
    } catch (error) {
      handleError(error, 'Failed to load booking');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadBookingDetails();
  };

  const handleConfirmBooking = () => {
    Alert.alert(
      'Confirm Booking',
      'Proceed to payment to confirm this booking?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Proceed to Payment', onPress: navigateToPayment },
      ]
    );
  };

  const navigateToPayment = () => {
    navigation.navigate('Payment', {
      bookingId: booking.id,
      amount: booking.total_amount,
      vendorId: booking.vendor_id,
      customerId: booking.customer_id,
    });
  };

  const handleCancelBooking = () => {
    Alert.alert(
      'Cancel Booking',
      'Are you sure you want to cancel this booking?',
      [
        { text: 'No', style: 'cancel' },
        { text: 'Yes, Cancel', style: 'destructive', onPress: cancelBooking },
      ]
    );
  };

  const cancelBooking = async () => {
    try {
      setActionLoading(true);
      const result = await BookingService.cancelBooking(
        bookingId,
        userInfo.id,
        'Cancelled by customer'
      );

      if (result.success) {
        showSuccess('Booking cancelled successfully');
        loadBookingDetails();
      } else {
        handleError(result.error || 'Failed to cancel booking');
      }
    } catch (error) {
      handleError(error, 'Failed to cancel booking');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const statusColors = {
      pending: colors.warning,
      approved: colors.success,
      confirmed: colors.primary,
      active: colors.info,
      completed: colors.success,
      cancelled: colors.error,
      rejected: colors.error,
    };
    return statusColors[status] || colors.gray;
  };

  const getStatusIcon = (status) => {
    const statusIcons = {
      pending: 'clock-outline',
      approved: 'check-circle',
      confirmed: 'check-decagram',
      active: 'play-circle',
      completed: 'check-all',
      cancelled: 'close-circle',
      rejected: 'close-circle',
    };
    return statusIcons[status] || 'information';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading booking details...</Text>
      </View>
    );
  }

  if (!booking) {
    return (
      <View style={styles.errorContainer}>
        <MaterialCommunityIcons name="alert-circle" size={64} color={colors.error} />
        <Text style={styles.errorText}>Booking not found</Text>
        <Button title="Go Back" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  const isCustomer = userInfo?.id === booking.customer_id;
  const isVendor = userInfo?.id === booking.vendor_id;
  const canConfirm = isCustomer && booking.status === 'approved';
  const canCancel = isCustomer && ['pending', 'approved'].includes(booking.status);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.dark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Booking Details</Text>
        <TouchableOpacity onPress={onRefresh}>
          <MaterialCommunityIcons name="refresh" size={24} color={colors.dark} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Status Card */}
        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <MaterialCommunityIcons
              name={getStatusIcon(booking.status)}
              size={32}
              color={getStatusColor(booking.status)}
            />
            <View style={styles.statusInfo}>
              <Text style={styles.statusLabel}>Booking Status</Text>
              <Text style={[styles.statusValue, { color: getStatusColor(booking.status) }]}>
                {booking.status.toUpperCase()}
              </Text>
            </View>
          </View>

          {booking.status === 'pending' && (
            <Text style={styles.statusMessage}>
              Waiting for vendor approval...
            </Text>
          )}

          {booking.status === 'approved' && isCustomer && (
            <Text style={styles.statusMessage}>
              ✓ Approved! Proceed to payment to confirm your booking.
            </Text>
          )}

          {booking.status === 'confirmed' && (
            <Text style={styles.statusMessage}>
              Payment received. Booking confirmed!
            </Text>
          )}
        </View>

        {/* Equipment Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Equipment</Text>
          <View style={styles.equipmentCard}>
            <Text style={styles.equipmentTitle}>{booking.equipment?.title}</Text>
            <Text style={styles.equipmentCategory}>{booking.equipment?.category}</Text>
          </View>
        </View>

        {/* Rental Period */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Rental Period</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="calendar-start" size={20} color={colors.primary} />
              <Text style={styles.infoLabel}>Start Date:</Text>
              <Text style={styles.infoValue}>
                {new Date(booking.start_date).toLocaleDateString()}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="calendar-end" size={20} color={colors.primary} />
              <Text style={styles.infoLabel}>End Date:</Text>
              <Text style={styles.infoValue}>
                {new Date(booking.end_date).toLocaleDateString()}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="calendar-clock" size={20} color={colors.primary} />
              <Text style={styles.infoLabel}>Duration:</Text>
              <Text style={styles.infoValue}>{booking.total_days} day(s)</Text>
            </View>
          </View>
        </View>

        {/* Contact Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {isCustomer ? 'Vendor Contact' : 'Customer Contact'}
          </Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="account" size={20} color={colors.primary} />
              <Text style={styles.infoLabel}>Name:</Text>
              <Text style={styles.infoValue}>
                {isCustomer
                  ? booking.vendor?.business_name || booking.vendor?.full_name
                  : booking.customer?.full_name}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="phone" size={20} color={colors.primary} />
              <Text style={styles.infoLabel}>Phone:</Text>
              <Text style={styles.infoValue}>
                {isCustomer ? booking.vendor?.phone : booking.customer?.phone}
              </Text>
            </View>
          </View>
        </View>

        {/* Price Breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Price Breakdown</Text>
          <View style={styles.priceCard}>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>
                Equipment ({booking.total_days} day{booking.total_days > 1 ? 's' : ''})
              </Text>
              <Text style={styles.priceValue}>ETB {booking.subtotal?.toFixed(2)}</Text>
            </View>

            {booking.with_driver && (
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>Driver</Text>
                <Text style={styles.priceValue}>ETB {booking.driver_cost?.toFixed(2)}</Text>
              </View>
            )}

            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Security Deposit (20%)</Text>
              <Text style={styles.priceValue}>ETB {booking.security_deposit?.toFixed(2)}</Text>
            </View>

            <View style={styles.priceDivider} />

            <View style={styles.priceRow}>
              <Text style={styles.priceLabelTotal}>Total Amount</Text>
              <Text style={styles.priceValueTotal}>ETB {booking.total_amount?.toFixed(2)}</Text>
            </View>
          </View>
        </View>

        {/* Payment Status */}
        {booking.payments && booking.payments.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payment Status</Text>
            {booking.payments.map((payment) => (
              <View key={payment.id} style={styles.paymentCard}>
                <View style={styles.paymentRow}>
                  <Text style={styles.paymentLabel}>Method:</Text>
                  <Text style={styles.paymentValue}>{payment.payment_method}</Text>
                </View>
                <View style={styles.paymentRow}>
                  <Text style={styles.paymentLabel}>Status:</Text>
                  <StatusBadge status={payment.status} />
                </View>
                <View style={styles.paymentRow}>
                  <Text style={styles.paymentLabel}>Amount:</Text>
                  <Text style={styles.paymentValue}>ETB {payment.amount}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Notes */}
        {booking.customer_notes && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Customer Notes</Text>
            <View style={styles.notesCard}>
              <Text style={styles.notesText}>{booking.customer_notes}</Text>
            </View>
          </View>
        )}

        {booking.vendor_notes && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Vendor Notes</Text>
            <View style={styles.notesCard}>
              <Text style={styles.notesText}>{booking.vendor_notes}</Text>
            </View>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Action Buttons */}
      {(canConfirm || canCancel) && (
        <View style={styles.actionBar}>
          {canCancel && (
            <Button
              title="Cancel Booking"
              onPress={handleCancelBooking}
              disabled={actionLoading}
              style={[styles.actionButton, styles.cancelButton]}
              textStyle={styles.cancelButtonText}
            />
          )}
          {canConfirm && (
            <Button
              title="Proceed to Payment"
              onPress={handleConfirmBooking}
              disabled={actionLoading}
              style={[styles.actionButton, styles.confirmButton]}
            />
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: typography.fontSize.md,
    color: colors.gray,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    padding: spacing.xl,
  },
  errorText: {
    fontSize: typography.fontSize.lg,
    color: colors.error,
    marginTop: spacing.md,
    marginBottom: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray,
    ...Platform.select({
      ios: {
        paddingTop: 50,
      },
      android: {
        paddingTop: spacing.md,
      },
    }),
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.dark,
  },
  statusCard: {
    backgroundColor: colors.white,
    padding: spacing.lg,
    marginBottom: spacing.sm,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  statusInfo: {
    marginLeft: spacing.md,
    flex: 1,
  },
  statusLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.gray,
    marginBottom: spacing.xs,
  },
  statusValue: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
  },
  statusMessage: {
    fontSize: typography.fontSize.md,
    color: colors.dark,
    backgroundColor: colors.background,
    padding: spacing.md,
    borderRadius: 8,
    marginTop: spacing.sm,
  },
  section: {
    backgroundColor: colors.white,
    padding: spacing.lg,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.dark,
    marginBottom: spacing.md,
  },
  equipmentCard: {
    backgroundColor: colors.background,
    padding: spacing.md,
    borderRadius: 12,
  },
  equipmentTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.dark,
    marginBottom: spacing.xs,
  },
  equipmentCategory: {
    fontSize: typography.fontSize.sm,
    color: colors.gray,
    textTransform: 'capitalize',
  },
  infoCard: {
    backgroundColor: colors.background,
    padding: spacing.md,
    borderRadius: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  infoLabel: {
    fontSize: typography.fontSize.md,
    color: colors.gray,
    marginLeft: spacing.sm,
    flex: 1,
  },
  infoValue: {
    fontSize: typography.fontSize.md,
    color: colors.dark,
    fontWeight: typography.fontWeight.medium,
  },
  priceCard: {
    backgroundColor: colors.background,
    padding: spacing.md,
    borderRadius: 12,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  priceLabel: {
    fontSize: typography.fontSize.md,
    color: colors.gray,
  },
  priceValue: {
    fontSize: typography.fontSize.md,
    color: colors.dark,
    fontWeight: typography.fontWeight.medium,
  },
  priceDivider: {
    height: 1,
    backgroundColor: colors.lightGray,
    marginVertical: spacing.sm,
  },
  priceLabelTotal: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.dark,
  },
  priceValueTotal: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  paymentCard: {
    backgroundColor: colors.background,
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.sm,
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  paymentLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.gray,
  },
  paymentValue: {
    fontSize: typography.fontSize.sm,
    color: colors.dark,
    fontWeight: typography.fontWeight.medium,
  },
  notesCard: {
    backgroundColor: colors.background,
    padding: spacing.md,
    borderRadius: 12,
  },
  notesText: {
    fontSize: typography.fontSize.md,
    color: colors.dark,
    lineHeight: 22,
  },
  actionBar: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.lightGray,
    elevation: 10,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: spacing.xs,
  },
  cancelButton: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.error,
  },
  cancelButtonText: {
    color: colors.error,
  },
  confirmButton: {
    backgroundColor: colors.primary,
  },
});

export default BookingDetailsScreen;
