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
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';
import { Calendar } from 'react-native-calendars';
import { colors, typography, spacing } from '../themes';
import Button from '../components/ui/Button';
import { BookingService } from '../api';
import { handleError, showSuccess } from '../utils/errorHandler';

const BookingRequestScreen = ({ route, navigation }) => {
  const { equipment } = route.params;
  const { userInfo } = useSelector((state) => state.user);

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectingStart, setSelectingStart] = useState(true);
  const [withDriver, setWithDriver] = useState(false);
  const [customerNotes, setCustomerNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);

  // Calculate rental details
  const totalDays = startDate && endDate 
    ? BookingService.calculateRentalDays(startDate, endDate)
    : 0;
  
  const pricePerDay = equipment.price_per_day || 0;
  const driverCost = withDriver ? (equipment.driver_cost_per_day || 0) * totalDays : 0;
  const subtotal = pricePerDay * totalDays;
  const securityDeposit = Math.round(subtotal * 0.2); // 20% deposit
  const totalAmount = subtotal + driverCost + securityDeposit;

  // Check availability when dates change
  useEffect(() => {
    if (startDate && endDate) {
      checkEquipmentAvailability();
    }
  }, [startDate, endDate]);

  const checkEquipmentAvailability = async () => {
    try {
      setCheckingAvailability(true);
      const result = await BookingService.checkAvailability(
        equipment.id,
        startDate,
        endDate
      );

      if (result.success) {
        setIsAvailable(result.isAvailable);
        if (!result.isAvailable) {
          Alert.alert(
            'Not Available',
            'This equipment is already booked for the selected dates. Please choose different dates.',
            [{ text: 'OK' }]
          );
        }
      }
    } catch (error) {
      console.error('Availability check error:', error);
    } finally {
      setCheckingAvailability(false);
    }
  };

  const handleDayPress = (day) => {
    const selectedDate = day.dateString;

    if (selectingStart) {
      setStartDate(selectedDate);
      setEndDate('');
      setSelectingStart(false);
    } else {
      if (selectedDate < startDate) {
        Alert.alert('Invalid Date', 'End date must be after start date');
        return;
      }
      setEndDate(selectedDate);
      setSelectingStart(true);
    }
  };

  const getMarkedDates = () => {
    const marked = {};

    if (startDate) {
      marked[startDate] = {
        startingDay: true,
        color: colors.primary,
        textColor: colors.white,
      };
    }

    if (endDate) {
      marked[endDate] = {
        endingDay: true,
        color: colors.primary,
        textColor: colors.white,
      };

      // Mark days in between
      if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const current = new Date(start);
        current.setDate(current.getDate() + 1);

        while (current < end) {
          const dateString = current.toISOString().split('T')[0];
          marked[dateString] = {
            color: '#FFE0B2',
            textColor: colors.dark,
          };
          current.setDate(current.getDate() + 1);
        }
      }
    }

    return marked;
  };

  const handleRequestBooking = async () => {
    // Validation
    if (!userInfo) {
      Alert.alert('Login Required', 'Please login to request a booking', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Login', onPress: () => navigation.navigate('Login') },
      ]);
      return;
    }

    if (!startDate || !endDate) {
      Alert.alert('Select Dates', 'Please select start and end dates');
      return;
    }

    if (!isAvailable) {
      Alert.alert('Not Available', 'Equipment is not available for selected dates');
      return;
    }

    if (totalDays < 1) {
      Alert.alert('Invalid Duration', 'Rental period must be at least 1 day');
      return;
    }

    // Confirm booking
    Alert.alert(
      'Confirm Booking Request',
      `Request rental for ${totalDays} day(s)?\n\nTotal: ETB ${totalAmount.toFixed(2)}`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', onPress: submitBookingRequest },
      ]
    );
  };

  const submitBookingRequest = async () => {
    try {
      setLoading(true);

      const bookingData = {
        customerId: userInfo.id,
        vendorId: equipment.vendor_id,
        equipmentId: equipment.id,
        startDate,
        endDate,
        pricePerDay,
        totalDays,
        withDriver,
        driverCost,
        securityDeposit,
        customerNotes,
      };

      const result = await BookingService.createBooking(bookingData);

      if (result.success) {
        showSuccess('Rental request sent successfully!');
        
        // Navigate to booking details
        navigation.replace('BookingDetails', { 
          bookingId: result.booking.id,
        });
      } else {
        handleError(result.error || 'Failed to create booking');
      }
    } catch (error) {
      handleError(error, 'Failed to send rental request');
    } finally {
      setLoading(false);
    }
  };

  const minDate = new Date().toISOString().split('T')[0];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.dark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Request Rental</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Equipment Info */}
        <View style={styles.equipmentCard}>
          <Text style={styles.equipmentTitle}>{equipment.title}</Text>
          <Text style={styles.equipmentPrice}>
            ETB {pricePerDay.toFixed(2)}/day
          </Text>
        </View>

        {/* Date Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Rental Period</Text>
          <Text style={styles.sectionSubtitle}>
            {selectingStart ? 'Select start date' : 'Select end date'}
          </Text>

          <Calendar
            minDate={minDate}
            onDayPress={handleDayPress}
            markingType="period"
            markedDates={getMarkedDates()}
            theme={{
              selectedDayBackgroundColor: colors.primary,
              todayTextColor: colors.primary,
              arrowColor: colors.primary,
              monthTextColor: colors.dark,
              textMonthFontWeight: 'bold',
            }}
          />

          {checkingAvailability && (
            <View style={styles.checkingContainer}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={styles.checkingText}>Checking availability...</Text>
            </View>
          )}

          {startDate && endDate && (
            <View style={styles.datesSummary}>
              <View style={styles.dateItem}>
                <MaterialCommunityIcons name="calendar-start" size={20} color={colors.primary} />
                <Text style={styles.dateLabel}>Start: {startDate}</Text>
              </View>
              <View style={styles.dateItem}>
                <MaterialCommunityIcons name="calendar-end" size={20} color={colors.primary} />
                <Text style={styles.dateLabel}>End: {endDate}</Text>
              </View>
              <View style={styles.dateItem}>
                <MaterialCommunityIcons name="calendar-clock" size={20} color={colors.primary} />
                <Text style={styles.dateLabel}>{totalDays} day(s)</Text>
              </View>
            </View>
          )}
        </View>

        {/* Driver Option */}
        {equipment.with_driver && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Driver Option</Text>
            <TouchableOpacity
              style={[styles.driverOption, withDriver && styles.driverOptionActive]}
              onPress={() => setWithDriver(!withDriver)}
            >
              <MaterialCommunityIcons
                name={withDriver ? 'checkbox-marked' : 'checkbox-blank-outline'}
                size={24}
                color={withDriver ? colors.primary : colors.gray}
              />
              <View style={styles.driverInfo}>
                <Text style={styles.driverLabel}>Include Driver</Text>
                <Text style={styles.driverCost}>
                  +ETB {equipment.driver_cost_per_day?.toFixed(2)}/day
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Price Breakdown */}
        {totalDays > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Price Breakdown</Text>
            <View style={styles.priceCard}>
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>
                  Equipment ({totalDays} day{totalDays > 1 ? 's' : ''})
                </Text>
                <Text style={styles.priceValue}>ETB {subtotal.toFixed(2)}</Text>
              </View>

              {withDriver && (
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>Driver</Text>
                  <Text style={styles.priceValue}>ETB {driverCost.toFixed(2)}</Text>
                </View>
              )}

              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>Security Deposit (20%)</Text>
                <Text style={styles.priceValue}>ETB {securityDeposit.toFixed(2)}</Text>
              </View>

              <View style={styles.priceDivider} />

              <View style={styles.priceRow}>
                <Text style={styles.priceLabelTotal}>Total Amount</Text>
                <Text style={styles.priceValueTotal}>ETB {totalAmount.toFixed(2)}</Text>
              </View>

              <Text style={styles.depositNote}>
                * Security deposit will be refunded after equipment return
              </Text>
            </View>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.totalInfo}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalAmount}>
            ETB {totalAmount.toFixed(2)}
          </Text>
        </View>
        <Button
          title={loading ? 'Sending...' : 'Request to Book'}
          onPress={handleRequestBooking}
          disabled={loading || !startDate || !endDate || !isAvailable || checkingAvailability}
          style={styles.bookButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
  equipmentCard: {
    backgroundColor: colors.white,
    padding: spacing.lg,
    marginBottom: spacing.sm,
  },
  equipmentTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.dark,
    marginBottom: spacing.xs,
  },
  equipmentPrice: {
    fontSize: typography.fontSize.md,
    color: colors.primary,
    fontWeight: typography.fontWeight.bold,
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
    marginBottom: spacing.xs,
  },
  sectionSubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.gray,
    marginBottom: spacing.md,
  },
  checkingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
  },
  checkingText: {
    marginLeft: spacing.sm,
    fontSize: typography.fontSize.sm,
    color: colors.gray,
  },
  datesSummary: {
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.background,
    borderRadius: 12,
  },
  dateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  dateLabel: {
    marginLeft: spacing.sm,
    fontSize: typography.fontSize.md,
    color: colors.dark,
    fontWeight: typography.fontWeight.medium,
  },
  driverOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.background,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.lightGray,
  },
  driverOptionActive: {
    borderColor: colors.primary,
    backgroundColor: '#FFF8E0',
  },
  driverInfo: {
    marginLeft: spacing.md,
    flex: 1,
  },
  driverLabel: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.dark,
    marginBottom: spacing.xs,
  },
  driverCost: {
    fontSize: typography.fontSize.sm,
    color: colors.primary,
    fontWeight: typography.fontWeight.bold,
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
  depositNote: {
    fontSize: typography.fontSize.xs,
    color: colors.gray,
    marginTop: spacing.sm,
    fontStyle: 'italic',
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  totalInfo: {
    flex: 1,
  },
  totalLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.gray,
  },
  totalAmount: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  bookButton: {
    flex: 1,
    marginLeft: spacing.md,
  },
});

export default BookingRequestScreen;
