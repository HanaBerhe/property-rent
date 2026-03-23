import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, typography, spacing } from '../../themes';
import PropertyCard from '../../components/ui/PropertyCard';
import { useEquipmentList } from '../../hooks/useEquipment';
import { useMyBookings } from '../../hooks/useBooking';

const DashboardScreen = () => {
  const navigation = useNavigation();
  const { userInfo } = useSelector(state => state.user);
  
  // Fetch featured equipment from database
  const { data: allEquipment, loading: equipmentLoading } = useEquipmentList({}, { enabled: true });
  
  // Fetch user's bookings for stats
  const { bookings, loading: bookingsLoading } = useMyBookings(null);
  
  const [stats, setStats] = useState({
    activeRentals: 0,
    totalEarnings: 0,
    propertiesListed: 0,
  });

  useEffect(() => {
    if (bookings && userInfo) {
      // Calculate stats from database
      const activeBookings = bookings.filter(b => 
        b.status === 'active' || b.status === 'approved'
      ).length;
      
      const completedBookings = bookings.filter(b => b.status === 'completed');
      const totalEarnings = completedBookings.reduce((sum, b) => sum + parseFloat(b.total_amount || 0), 0);
      
      setStats({
        activeRentals: activeBookings,
        totalEarnings: totalEarnings.toFixed(2),
        propertiesListed: userInfo.role === 'vendor' ? (allEquipment?.length || 0) : 0,
      });
    }
  }, [bookings, allEquipment, userInfo]);

  const handleViewDetails = (property) => {
    navigation.navigate('PropertiesTab', {
      screen: 'PropertyDetails',
      params: { equipment: property },
    });
  };

  const handleRent = (property) => {
    navigation.navigate('CreateBooking', { equipment: property });
  };

  // Featured equipment - top rated from database
  const featuredProperties = allEquipment
    ?.filter(p => p.average_rating > 4.0 || p.total_bookings > 5)
    .slice(0, 5) || [];

  const QuickActionButton = ({ icon, label, onPress, color = '#FF9800' }) => (
    <TouchableOpacity style={styles.actionBtn} onPress={onPress}>
      <View style={[styles.actionIconContainer, { backgroundColor: color + '20' }]}>
        <MaterialCommunityIcons name={icon} size={24} color={color} />
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
    </TouchableOpacity>
  );

  if (!userInfo) {
    return (
      <View style={styles.container}>
        <View style={styles.centerContent}>
          <MaterialCommunityIcons name="account-alert-outline" size={64} color="#CCC" />
          <Text style={styles.emptyText}>Please login to view dashboard</Text>
          <TouchableOpacity 
            style={styles.loginButton}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.loginButtonText}>Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header Section with Gradient */}
        <LinearGradient
          colors={['#263238', '#37474F']}
          style={styles.headerGradient}
        >
          <View style={styles.headerContent}>
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.welcomeText}>Welcome back,</Text>
                <Text style={styles.userName}>
                  {userInfo?.full_name || userInfo?.name || 'Guest'}
                </Text>
              </View>
              <TouchableOpacity 
                onPress={() => navigation.navigate('Profile')} 
                style={styles.profileBtn}
              >
                <MaterialCommunityIcons name="account-circle" size={32} color="white" />
              </TouchableOpacity>
            </View>

            {/* Stats Cards Row - Data from database */}
            <View style={styles.statsContainer}>
              <View style={styles.statCard}>
                <MaterialCommunityIcons 
                  name="key-variant" 
                  size={24} 
                  color="#FF9800" 
                  style={styles.statIconTop}
                />
                <Text style={styles.statValue}>{stats.activeRentals}</Text>
                <Text style={styles.statLabel}>Active Rentals</Text>
              </View>
              <View style={styles.statCard}>
                <MaterialCommunityIcons 
                  name="cash-multiple" 
                  size={24} 
                  color="#4CAF50" 
                  style={styles.statIconTop}
                />
                <Text style={styles.statValue}>{stats.totalEarnings} ETB</Text>
                <Text style={styles.statLabel}>Earnings</Text>
              </View>
              {userInfo.role === 'vendor' && (
                <View style={styles.statCard}>
                  <MaterialCommunityIcons 
                    name="format-list-bulleted" 
                    size={24} 
                    color="#2196F3" 
                    style={styles.statIconTop}
                  />
                  <Text style={styles.statValue}>{stats.propertiesListed}</Text>
                  <Text style={styles.statLabel}>Listings</Text>
                </View>
              )}
            </View>
          </View>
        </LinearGradient>

        <View style={styles.bodyContainer}>
          {/* Quick Actions */}
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsRow}>
            {userInfo.role === 'vendor' && (
              <QuickActionButton
                icon="plus-circle"
                label="Add Listing"
                onPress={() => navigation.navigate('AddPropertyTab')}
              />
            )}
            {userInfo.role === 'corporate' && (
              <QuickActionButton
                icon="office-building"
                label="Corporate"
                onPress={() => navigation.navigate('CorporateDashboard')}
                color="#FF5722"
              />
            )}
            <QuickActionButton
              icon="clipboard-text"
              label="My Bookings"
              onPress={() => navigation.navigate('BookingsTab')}
              color="#2196F3"
            />
            <QuickActionButton
              icon="magnify"
              label="Browse"
              onPress={() => navigation.navigate('Home')}
              color="#4CAF50"
            />
            <QuickActionButton
              icon="account"
              label="Profile"
              onPress={() => navigation.navigate('Profile')}
              color="#9C27B0"
            />
          </View>

          {/* Featured Section - From database */}
          {featuredProperties.length > 0 && (
            <>
              <View style={styles.featuredHeader}>
                <Text style={styles.sectionTitle}>Featured Equipment</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Home')}>
                  <Text style={styles.seeAllText}>See All</Text>
                </TouchableOpacity>
              </View>

              {equipmentLoading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color="#FF9800" />
                </View>
              ) : (
                <FlatList
                  data={featuredProperties}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={item => item.id.toString()}
                  contentContainerStyle={styles.featuredList}
                  renderItem={({ item }) => (
                    <View style={{ width: 280, marginRight: 15 }}>
                      <PropertyCard
                        property={item}
                        onPress={() => handleViewDetails(item)}
                      />
                    </View>
                  )}
                />
              )}
            </>
          )}

          {/* Recent Activity */}
          {bookings && bookings.length > 0 && (
            <>
              <View style={styles.featuredHeader}>
                <Text style={styles.sectionTitle}>Recent Activity</Text>
                <TouchableOpacity onPress={() => navigation.navigate('BookingsTab')}>
                  <Text style={styles.seeAllText}>View All</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.activityContainer}>
                {bookings.slice(0, 3).map((booking) => (
                  <TouchableOpacity 
                    key={booking.id}
                    style={styles.activityItem}
                    onPress={() => navigation.navigate('BookingDetails', { bookingId: booking.id })}
                  >
                    <View style={styles.activityIcon}>
                      <MaterialCommunityIcons 
                        name="calendar-check" 
                        size={20} 
                        color="#FF9800" 
                      />
                    </View>
                    <View style={styles.activityInfo}>
                      <Text style={styles.activityTitle} numberOfLines={1}>
                        {booking.equipment?.title || 'Booking'}
                      </Text>
                      <Text style={styles.activityDate}>
                        {new Date(booking.created_at).toLocaleDateString()}
                      </Text>
                    </View>
                    <View style={[
                      styles.activityStatus,
                      { backgroundColor: getStatusColor(booking.status) }
                    ]}>
                      <Text style={styles.activityStatusText}>
                        {booking.status}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          <View style={{ height: 80 }} />
        </View>
      </ScrollView>
    </View>
  );
};

// Helper function for status colors
const getStatusColor = (status) => {
  const colors = {
    pending: '#FFA000',
    approved: '#4CAF50',
    active: '#2196F3',
    completed: '#9E9E9E',
    cancelled: '#F44336',
    rejected: '#F44336',
  };
  return colors[status] || '#9E9E9E';
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: colors.gray,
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
  headerGradient: {
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 25,
  },
  welcomeText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.white,
  },
  profileBtn: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    padding: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 15,
    padding: 15,
    alignItems: 'center',
  },
  statIconTop: {
    marginBottom: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.white,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.7)',
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  bodyContainer: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.dark,
    marginBottom: 15,
  },
  quickActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  actionBtn: {
    alignItems: 'center',
    width: 70,
  },
  actionIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionLabel: {
    fontSize: 11,
    color: colors.dark,
    textAlign: 'center',
    fontWeight: '500',
  },
  featuredHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  seeAllText: {
    color: '#FF9800',
    fontWeight: '600',
    fontSize: 14,
  },
  featuredList: {
    paddingBottom: 20,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  activityContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF3E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityInfo: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.dark,
    marginBottom: 2,
  },
  activityDate: {
    fontSize: 12,
    color: colors.gray,
  },
  activityStatus: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  activityStatusText: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
});

export default DashboardScreen;
