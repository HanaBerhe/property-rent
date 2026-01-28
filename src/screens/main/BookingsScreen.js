import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { IconButton } from 'react-native-paper';
import { useMyBookings } from '../../hooks/useBooking';
import colors from '../../themes/colors';
import StatusBadge from '../../components/ui/StatusBadge';
import CustomButton from '../../components/ui/CustomButton';

const BookingsScreen = () => {
  const navigation = useNavigation();
  const user = useSelector(state => state.user.currentUser);
  
  // Fetch bookings from backend
  const { data: bookings, loading, error, refetch } = useMyBookings(user?.id);

  const formatCurrency = (amount) => {
    return `$${amount}`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  // Show loading state
  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading bookings...</Text>
      </View>
    );
  }

  // Show error state
  if (error) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.errorText}>Error loading bookings</Text>
        <Text style={styles.errorSubtext}>{error}</Text>
        <TouchableOpacity onPress={refetch} style={styles.retryButton}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={refetch} />
      }
    >
      {/* Back Button */}
      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => navigation.navigate('Hero')}
      >
        <IconButton 
          icon="arrow-left" 
          size={24} 
          iconColor={colors.white} 
        />
      </TouchableOpacity>
      
      {/* Bookings Header */}
      <Text style={styles.sectionTitle}>My Bookings</Text>
      
      {/* Show message if no bookings */}
      {(!bookings || bookings.length === 0) && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No bookings yet</Text>
          <Text style={styles.emptySubtext}>Start browsing equipment to make your first booking</Text>
          <TouchableOpacity 
            onPress={() => navigation.navigate('Properties')}
            style={styles.browseButton}
          >
            <Text style={styles.browseButtonText}>Browse Equipment</Text>
          </TouchableOpacity>
        </View>
      )}
      
      {/* Bookings Table */}
      {bookings && bookings.length > 0 && (
        <View style={styles.bookingsContainer}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, styles.propertyColumn]}>Equipment</Text>
            <Text style={[styles.tableHeaderText, styles.ownerColumn]}>Vendor</Text>
            <Text style={[styles.tableHeaderText, styles.datesColumn]}>Dates</Text>
            <Text style={[styles.tableHeaderText, styles.costColumn]}>Cost</Text>
            <Text style={[styles.tableHeaderText, styles.statusColumn]}>Status</Text>
            <Text style={[styles.tableHeaderText, styles.actionsColumn]}>Actions</Text>
          </View>
          
          {bookings.map(booking => (
            <View key={booking.id} style={styles.tableRow}>
              <Text style={[styles.tableCell, styles.propertyColumn]}>
                {booking.equipment?.title || 'Equipment'}
              </Text>
              <Text style={[styles.tableCell, styles.ownerColumn]}>
                {booking.vendor?.business_name || booking.vendor?.full_name || 'Vendor'}
              </Text>
              <Text style={[styles.tableCell, styles.datesColumn]}>
                {formatDate(booking.start_date)} - {formatDate(booking.end_date)}
              </Text>
              <Text style={[styles.tableCell, styles.costColumn]}>
                {formatCurrency(booking.total_cost)}
              </Text>
              <View style={[styles.tableCell, styles.statusColumn]}>
                <StatusBadge status={booking.status} />
              </View>
              <View style={[styles.tableCell, styles.actionsColumn]}>
                <CustomButton 
                  title="View" 
                  onPress={() => navigation.navigate('BookingDetails', { booking })}
                  variant="secondary"
                  style={styles.actionButton}
                />
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    marginTop: 70,
    padding: 20,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: colors.textSecondary,
  },
  errorText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.danger,
    marginBottom: 10,
  },
  errorSubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  backButton: {
    position: 'absolute',
    top: 20,
    left: 20,
    backgroundColor: colors.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    elevation: 5,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginVertical: 20,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 50,
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textSecondary,
    marginBottom: 10,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  browseButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  browseButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  bookingsContainer: {
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 15,
    elevation: 5,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 10,
    marginBottom: 10,
  },
  tableHeaderText: {
    fontWeight: 'bold',
    color: colors.text,
    fontSize: 14,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingVertical: 15,
  },
  tableCell: {
    color: colors.text,
    fontSize: 14,
  },
  propertyColumn: {
    flex: 2,
  },
  ownerColumn: {
    flex: 1.5,
  },
  datesColumn: {
    flex: 1.5,
  },
  costColumn: {
    flex: 1,
  },
  statusColumn: {
    flex: 1,
    justifyContent: 'center',
  },
  actionsColumn: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  actionButton: {
    minWidth: 60,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
});

export default BookingsScreen;
