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
  Image,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { IconButton, Chip, Divider, Surface } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { useMyBookings } from '../../hooks/useBooking';
import colors from '../../themes/colors';
import StatusBadge from '../../components/ui/StatusBadge';
import CustomButton from '../../components/ui/CustomButton';

const BookingsScreen = () => {
  const navigation = useNavigation();
  const currentUser = useSelector(state => state.user.userInfo);
  
  // Use the hook to fetch bookings (no status filter = all)
  const { data: bookings, loading, error, refetch } = useMyBookings(null);

  // Refresh when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const formatCurrency = (amount) => {
    return `${parseFloat(amount).toFixed(2)} ETB`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const renderBookingItem = ({ item }) => {
    const isVendor = currentUser?.id === item.vendor_id;
    const otherParty = isVendor ? item.customer : item.vendor;
    const title = item.equipment?.title || 'Unknown Equipment';
    const image = item.equipment?.images && item.equipment.images.length > 0 
      ? item.equipment.images[0] 
      : 'https://via.placeholder.com/150';

    return (
      <Surface style={styles.bookingCard} elevation={2}>
        <View style={styles.cardHeader}>
            <View style={styles.dateContainer}>
                 <IconButton icon="calendar-range" size={16} iconColor={colors.textSecondary} style={{margin: 0}} />
                 <Text style={styles.dateText}>
                    {formatDate(item.start_date)} - {formatDate(item.end_date)}
                 </Text>
            </View>
            <StatusBadge status={item.status} />
        </View>

        <Divider style={styles.divider} />

        <View style={styles.cardBody}>
            <Image source={{ uri: image }} style={styles.bookingImage} />
            <View style={styles.bookingInfo}>
                <Text style={styles.equipmentTitle} numberOfLines={1}>{title}</Text>
                <Text style={styles.priceText}>Total: {formatCurrency(item.total_amount)}</Text>
                
                <View style={styles.partyInfo}>
                    <Text style={styles.partyLabel}>{isVendor ? 'Customer:' : 'Provider:'}</Text>
                    <Text style={styles.partyName} numberOfLines={1}>
                        {otherParty?.business_name || otherParty?.full_name || 'Unknown User'}
                    </Text>
                </View>
            </View>
        </View>

        <View style={styles.cardActions}>
            <CustomButton 
                title="Details" 
                variant="outline"
                size="small"
                style={{ flex: 1, marginRight: 8 }}
                onPress={() => navigation.navigate('BookingDetails', { bookingId: item.id })}
            />
             {item.status === 'confirmed' && (
                 <CustomButton 
                    title="Message" 
                    variant="secondary"
                    size="small"
                    style={{ flex: 1 }}
                    icon="message-outline"
                    onPress={() => navigation.navigate('Chat', { 
                        recipientId: isVendor ? item.customer_id : item.vendor_id, 
                        bookingId: item.id 
                    })}
                />
             )}
        </View>
      </Surface>
    );
  };

  // Login Check
  if (!currentUser?.id) {
     return (
        <View style={styles.centerContainer}>
             <Text style={styles.messageText}>Please login to view your bookings.</Text>
             <CustomButton 
                title="Login" 
                onPress={() => navigation.navigate('Login')}
                style={{ marginTop: 20, width: 200 }}
             />
        </View>
     )
  }

  return (
    <View style={styles.container}>
      {/* Consistent Header */}
      <View style={styles.header}>
        <LinearGradient
            colors={[colors.primary, '#FFB74D']}
            style={styles.headerGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
        >
            <View style={styles.headerContent}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <IconButton icon="arrow-left" size={24} iconColor="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>My Bookings</Text>
                <View style={{ width: 40 }} /> 
            </View>
        </LinearGradient>
      </View>

      {/* Content */}
      <View style={styles.contentContainer}>
        {loading && !bookings ? (
            <View style={styles.centerContent}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={styles.loadingText}>Loading your rentals...</Text>
            </View>
        ) : error ? (
            <View style={styles.centerContent}>
                <Text style={styles.errorText}>Could not load bookings</Text>
                <CustomButton title="Retry" onPress={refetch} variant="text" />
            </View>
        ) : (!bookings || bookings.length === 0) ? (
            <View style={styles.emptyState}>
                <View style={styles.emptyIconContainer}>
                     <IconButton icon="calendar-blank" size={60} iconColor="#CCC" />
                </View>
                <Text style={styles.emptyText}>No Bookings Found</Text>
                <Text style={styles.emptySubtext}>
                    {currentUser.role === 'vendor' 
                        ? "You haven't received any rental requests yet." 
                        : "You haven't rented any equipment yet."}
                </Text>
                 {currentUser.role !== 'vendor' && (
                    <CustomButton 
                        title="Browse Equipment" 
                        onPress={() => navigation.navigate('Home')}
                        style={{ marginTop: 20, width: '80%' }}
                    />
                 )}
            </View>
        ) : (
            <FlatList
                data={bookings}
                renderItem={renderBookingItem}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={loading} onRefresh={refetch} colors={[colors.primary]} />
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
    backgroundColor: '#F7F7F7',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F7F7F7',
    padding: 20,
  },
  header: {
    height: Platform.OS === 'ios' ? 100 : 80,
    zIndex: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
      },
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
  
  // Card Styles
  bookingCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  dateContainer: {
      flexDirection: 'row',
      alignItems: 'center',
  },
  dateText: {
      fontSize: 12,
      color: colors.textSecondary,
      marginLeft: 4,
      fontWeight: '500',
  },
  divider: {
      height: 1,
      backgroundColor: '#F0F0F0',
  },
  cardBody: {
      flexDirection: 'row',
      padding: 12,
  },
  bookingImage: {
      width: 70,
      height: 70,
      borderRadius: 8,
      backgroundColor: '#F0F0F0',
  },
  bookingInfo: {
      flex: 1,
      marginLeft: 12,
      justifyContent: 'space-between',
  },
  equipmentTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: '#333',
  },
  priceText: {
      fontSize: 14,
      color: colors.primary,
      fontWeight: '700',
  },
  partyInfo: {
      flexDirection: 'row',
      alignItems: 'center',
  },
  partyLabel: {
      fontSize: 12,
      color: '#888',
      marginRight: 4,
  },
  partyName: {
      fontSize: 12,
      color: '#444',
      fontWeight: '600',
      flex: 1,
  },
  cardActions: {
      flexDirection: 'row',
      paddingHorizontal: 12,
      paddingBottom: 12,
      paddingTop: 4,
  },

  // States
  centerContent: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
  },
  loadingText: {
      marginTop: 10,
      color: '#666',
  },
  errorText: {
      color: colors.danger,
      marginBottom: 10,
  },
  emptyState: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 30,
  },
  emptyIconContainer: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: '#F5F5F5',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 20,
  },
  emptyText: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#333',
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
  },
});

export default BookingsScreen;
