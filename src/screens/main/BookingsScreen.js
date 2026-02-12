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
import { IconButton, Surface } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useMyBookings } from '../../hooks/useBooking';
import { colors, typography, spacing } from '../../themes';
import StatusBadge from '../../components/ui/StatusBadge';
import CustomButton from '../../components/ui/CustomButton';

const BookingsScreen = () => {
  const navigation = useNavigation();
  const currentUser = useSelector(state => state.user.userInfo);
  
  // Use the hook to fetch bookings - properly connected to database
  const { bookings, loading, error, refetch } = useMyBookings(null);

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
    // Database fields from bookings table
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
                 <MaterialCommunityIcons name="calendar-range" size={16} color={colors.gray} />
                 <Text style={styles.dateText}>
                    {formatDate(item.start_date)} - {formatDate(item.end_date)}
                 </Text>
            </View>
            <StatusBadge status={item.status} />
        </View>

        <View style={styles.divider} />

        <View style={styles.cardBody}>
            <Image source={{ uri: image }} style={styles.bookingImage} />
            <View style={styles.bookingInfo}>
                <Text style={styles.equipmentTitle} numberOfLines={1}>{title}</Text>
                
                {/* Database field: total_amount */}
                <Text style={styles.priceText}>
                  Total: {formatCurrency(item.total_amount)}
                </Text>
                
                {/* Database field: total_days */}
                <Text style={styles.daysText}>
                  {item.total_days} {item.total_days === 1 ? 'day' : 'days'}
                </Text>
                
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
             {(item.status === 'approved' || item.status === 'active') && (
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
             <View style={styles.emptyIconContainer}>
               <MaterialCommunityIcons name="lock-outline" size={64} color="#CCC" />
             </View>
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
            colors={['#FF9800', '#FFB74D']}
            style={styles.headerGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
        >
            <View style={styles.headerContent}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color="white" />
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
                <ActivityIndicator size="large" color="#FF9800" />
                <Text style={styles.loadingText}>Loading your rentals...</Text>
            </View>
        ) : error ? (
            <View style={styles.centerContent}>
                <MaterialCommunityIcons name="alert-circle-outline" size={48} color={colors.danger} />
                <Text style={styles.errorText}>Could not load bookings</Text>
                <CustomButton title="Retry" onPress={refetch} variant="text" />
            </View>
        ) : (!bookings || bookings.length === 0) ? (
            <View style={styles.emptyState}>
                <View style={styles.emptyIconContainer}>
                     <MaterialCommunityIcons name="calendar-blank" size={64} color="#CCC" />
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
                    <RefreshControl 
                      refreshing={loading} 
                      onRefresh={refetch} 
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
    paddingVertical: 10,
  },
  dateContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
  },
  dateText: {
      fontSize: 12,
      color: colors.gray,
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
      width: 80,
      height: 80,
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
      fontSize: 15,
      color: '#FF9800',
      fontWeight: '700',
  },
  daysText: {
      fontSize: 12,
      color: colors.gray,
      fontWeight: '500',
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
      marginTop: 12,
      marginBottom: 10,
      fontSize: 16,
  },
  emptyState: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 30,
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
      marginBottom: 8,
      marginTop: 8,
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
  },
});

export default BookingsScreen;
