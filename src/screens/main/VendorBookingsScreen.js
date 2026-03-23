import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Platform,
  Alert,
  Image,
  Linking,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { format } from 'date-fns';

import { getVendorBookings, approveBooking, rejectBooking } from '../../api/supabase/booking.service';
import { colors } from '../../themes';
import StatusBadge from '../../components/common/StatusBadge';
import StartConversationButton from '../../components/messaging/StartConversationButton';

const VendorBookingsScreen = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector((state) => state.user);

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all'); // all, pending, approved, active, completed
  const [processingBooking, setProcessingBooking] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, [filter]);

  const fetchBookings = async () => {
    if (!userInfo?.id) return;

    try {
      setLoading(true);
      const filterStatus = filter === 'all' ? null : filter;
      const result = await getVendorBookings(userInfo.id, filterStatus);

      if (result.success) {
        setBookings(result.bookings);
      } else {
        Alert.alert('Error', result.error || 'Failed to load bookings');
      }
    } catch (error) {
      console.error('Fetch bookings error:', error);
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchBookings();
    setRefreshing(false);
  };

  // UC-16: Approve Request
  const handleApprove = async (booking) => {
    Alert.alert(
      'Approve Booking',
      `Approve rental request from ${booking.customer.full_name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          onPress: async () => {
            setProcessingBooking(booking.id);
            const result = await approveBooking(booking.id, '');

            if (result.success) {
              Alert.alert('Success', 'Booking approved! Customer has been notified.');
              await fetchBookings();
            } else {
              Alert.alert('Error', result.error || 'Failed to approve booking');
            }
            setProcessingBooking(null);
          },
        },
      ]
    );
  };

  // UC-16: Reject Request
  const handleReject = async (booking) => {
    Alert.prompt(
      'Reject Booking',
      'Please provide a reason for rejection (optional):',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async (reason) => {
            setProcessingBooking(booking.id);
            const result = await rejectBooking(booking.id, reason || 'Not available');

            if (result.success) {
              Alert.alert('Rejected', 'Booking rejected. Customer has been notified.');
              await fetchBookings();
            } else {
              Alert.alert('Error', result.error || 'Failed to reject booking');
            }
            setProcessingBooking(null);
          },
        },
      ],
      'plain-text'
    );
  };

  // UC-17: Communication Options
  const handleCall = (phoneNumber) => {
    if (!phoneNumber) {
      Alert.alert('No Phone Number', 'Customer phone number not available');
      return;
    }
    Linking.openURL(`tel:${phoneNumber}`);
  };

  const handleWhatsApp = (phoneNumber, customerName) => {
    if (!phoneNumber) {
      Alert.alert('No Phone Number', 'Customer phone number not available');
      return;
    }
    // Format phone number for WhatsApp (remove spaces, dashes, etc.)
    const formattedPhone = phoneNumber.replace(/[^0-9+]/g, '');
    const message = encodeURIComponent(`Hello ${customerName}, regarding your rental request...`);
    Linking.openURL(`whatsapp://send?phone=${formattedPhone}&text=${message}`);
  };

  const showCommunicationOptions = (booking) => {
    Alert.alert(
      'Contact Customer',
      `Choose how to contact ${booking.customer.full_name}`,
      [
        {
          text: 'In-App Message',
          onPress: () => {
            // StartConversationButton will handle this
          },
        },
        {
          text: 'Phone Call',
          onPress: () => handleCall(booking.customer.phone),
        },
        {
          text: 'WhatsApp',
          onPress: () => handleWhatsApp(booking.customer.phone, booking.customer.full_name),
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  };

  const renderBookingCard = ({ item }) => {
    const isPending = item.status === 'pending';
    const isProcessing = processingBooking === item.id;

    return (
      <TouchableOpacity
        style={styles.bookingCard}
        onPress={() => navigation.navigate('BookingDetails', { bookingId: item.id })}
        disabled={isProcessing}
      >
        {/* Equipment Image */}
        <View style={styles.cardHeader}>
          {item.equipment?.images && item.equipment.images.length > 0 ? (
            <Image
              source={{ uri: item.equipment.images[0] }}
              style={styles.equipmentImage}
            />
          ) : (
            <View style={[styles.equipmentImage, styles.placeholderImage]}>
              <MaterialCommunityIcons name="image-off" size={32} color="#CCC" />
            </View>
          )}

          <View style={styles.cardHeaderInfo}>
            <Text style={styles.equipmentTitle} numberOfLines={1}>
              {item.equipment?.title || 'Equipment'}
            </Text>
            <Text style={styles.customerName}>
              <MaterialCommunityIcons name="account" size={14} color="#666" />
              {' '}{item.customer?.full_name || 'Customer'}
            </Text>
            <Text style={styles.dateRange}>
              <MaterialCommunityIcons name="calendar-range" size={14} color="#666" />
              {' '}{format(new Date(item.start_date), 'MMM dd')} - {format(new Date(item.end_date), 'MMM dd')}
            </Text>
          </View>

          <StatusBadge status={item.status} />
        </View>

        {/* Booking Details */}
        <View style={styles.cardBody}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Duration:</Text>
            <Text style={styles.detailValue}>{item.total_days} days</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Total Amount:</Text>
            <Text style={styles.detailValue}>{item.total_amount} ETB</Text>
          </View>
          {item.customer_notes && (
            <View style={styles.notesContainer}>
              <Text style={styles.notesLabel}>Customer Notes:</Text>
              <Text style={styles.notesText}>{item.customer_notes}</Text>
            </View>
          )}

          {/* UC-17: Communication Options */}
          <View style={styles.communicationContainer}>
            <Text style={styles.communicationLabel}>Contact Customer:</Text>
            <View style={styles.communicationButtons}>
              <StartConversationButton
                otherUserId={item.customer.id}
                otherUserName={item.customer.full_name}
                bookingId={item.id}
                variant="icon"
                style={styles.commButton}
              />
              <TouchableOpacity
                style={styles.commButton}
                onPress={() => handleCall(item.customer.phone)}
              >
                <MaterialCommunityIcons name="phone" size={20} color="#4CAF50" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.commButton}
                onPress={() => handleWhatsApp(item.customer.phone, item.customer.full_name)}
              >
                <MaterialCommunityIcons name="whatsapp" size={20} color="#25D366" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Action Buttons for Pending Requests - UC-16 */}
        {isPending && (
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.actionButton, styles.rejectButton]}
              onPress={() => handleReject(item)}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <>
                  <MaterialCommunityIcons name="close-circle" size={20} color="white" />
                  <Text style={styles.actionButtonText}>Reject</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.approveButton]}
              onPress={() => handleApprove(item)}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <>
                  <MaterialCommunityIcons name="check-circle" size={20} color="white" />
                  <Text style={styles.actionButtonText}>Approve</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* New Request Badge - UC-15 */}
        {isPending && (
          <View style={styles.newBadge}>
            <MaterialCommunityIcons name="bell-ring" size={12} color="white" />
            <Text style={styles.newBadgeText}>NEW REQUEST</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderFilterTabs = () => (
    <View style={styles.filterContainer}>
      {['all', 'pending', 'approved', 'active', 'completed'].map((tab) => (
        <TouchableOpacity
          key={tab}
          style={[styles.filterTab, filter === tab && styles.filterTabActive]}
          onPress={() => setFilter(tab)}
        >
          <Text style={[styles.filterTabText, filter === tab && styles.filterTabTextActive]}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <MaterialCommunityIcons name="calendar-blank" size={64} color="#CCC" />
      <Text style={styles.emptyTitle}>No Bookings</Text>
      <Text style={styles.emptySubtitle}>
        {filter === 'pending'
          ? 'No pending rental requests'
          : `No ${filter} bookings found`}
      </Text>
    </View>
  );

  const pendingCount = bookings.filter(b => b.status === 'pending').length;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <LinearGradient
          colors={['#263238', '#37474F']}
          style={styles.headerGradient}
        >
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.headerTitle}>Rental Requests</Text>
              <Text style={styles.headerSubtitle}>
                {pendingCount > 0 && `${pendingCount} pending request${pendingCount > 1 ? 's' : ''}`}
              </Text>
            </View>
            <TouchableOpacity onPress={onRefresh} style={styles.refreshButton}>
              <MaterialCommunityIcons name="refresh" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </View>

      {/* Filter Tabs */}
      {renderFilterTabs()}

      {/* Bookings List */}
      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF9800" />
          <Text style={styles.loadingText}>Loading bookings...</Text>
        </View>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderBookingCard}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={renderEmptyState}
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
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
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
  refreshButton: {
    padding: 8,
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
  },
  filterTabActive: {
    backgroundColor: '#FF9800',
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  filterTabTextActive: {
    color: 'white',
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
  listContent: {
    padding: 16,
    paddingBottom: 80,
  },
  bookingCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
      android: { elevation: 3 },
    }),
  },
  cardHeader: {
    flexDirection: 'row',
    padding: 12,
    alignItems: 'center',
  },
  equipmentImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  placeholderImage: {
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardHeaderInfo: {
    flex: 1,
  },
  equipmentTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  customerName: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
  },
  dateRange: {
    fontSize: 12,
    color: '#666',
  },
  cardBody: {
    padding: 12,
    paddingTop: 0,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  notesContainer: {
    marginTop: 8,
    padding: 12,
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
  },
  notesLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
  },
  notesText: {
    fontSize: 13,
    color: '#333',
    lineHeight: 18,
  },
  communicationContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  communicationLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  communicationButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  commButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  actionButtons: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 6,
  },
  rejectButton: {
    backgroundColor: '#F44336',
    borderBottomLeftRadius: 12,
  },
  approveButton: {
    backgroundColor: '#4CAF50',
    borderBottomRightRadius: 12,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '700',
  },
  newBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#FF5722',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  newBadgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
});

export default VendorBookingsScreen;
