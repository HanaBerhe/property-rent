import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  StatusBar,
  Image,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { IconButton, Surface } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import colors from '../../themes/colors';
import PropertyCard from '../../components/ui/PropertyCard';
import { clearUser } from '../../store/slices/userSlice';
import { MOCK_PROPERTIES } from '../../data/mockProperties'; // Import mock data

const DashboardScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { userInfo, stats } = useSelector(state => state.user);
  const { properties } = useSelector(state => state.properties);

  const handleViewDetails = (property) => {
    navigation.navigate('PropertiesTab', {
      screen: 'PropertyDetails',
      params: { equipment: property }, // Ensure param name matches PropertyDetails expectation
    });
  };

  const handleRent = (property) => {
    navigation.navigate('CreateBooking', { equipment: property });
  };

  const handleLogout = () => {
    dispatch(clearUser());
    navigation.navigate('Hero');
  };

  // Combine Redux properties with Mock properties for a rich dashboard
  // Only use mock data if Redux properties are empty, or mix them?
  // For now, let's use MOCK_PROPERTIES for the "Featured" section to ensure it looks good.
  const displayProperties = (properties && properties.length > 0) ? properties : MOCK_PROPERTIES;
  const featuredProperties = displayProperties.filter(p => p.featured || p.rating > 4.5).slice(0, 5);

  const QuickActionButton = ({ icon, label, onPress, color = colors.primary }) => (
    <TouchableOpacity style={styles.actionBtn} onPress={onPress}>
      <View style={[styles.actionIconContainer, { backgroundColor: color + '20' }]}>
        <IconButton icon={icon} size={24} iconColor={color} style={{ margin: 0 }} />
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header Section with Gradient */}
        <LinearGradient
          colors={[colors.secondary, '#1a252f']} // Deep Gunmetal to Darker
          style={styles.headerGradient}
        >
          <View style={styles.headerContent}>
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.welcomeText}>Welcome back,</Text>
                <Text style={styles.userName}>{userInfo?.name || 'Guest'}</Text>
              </View>
              <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
                <IconButton icon="logout" size={20} iconColor={colors.white} />
              </TouchableOpacity>
            </View>

            {/* Stats Cards Row */}
            <View style={styles.statsContainer}>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{stats?.activeRentals || 0}</Text>
                <Text style={styles.statLabel}>Active Rentals</Text>
                <IconButton icon="key" size={20} iconColor={colors.primary} style={styles.statIcon} />
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>${stats?.totalEarnings || 0}</Text>
                <Text style={styles.statLabel}>Earnings</Text>
                <IconButton icon="cash" size={20} iconColor={colors.success} style={styles.statIcon} />
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{stats?.propertiesListed || 0}</Text>
                <Text style={styles.statLabel}>Listings</Text>
                <IconButton icon="format-list-bulleted" size={20} iconColor={colors.info} style={styles.statIcon} />
              </View>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.bodyContainer}>
          {/* Quick Actions */}
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsRow}>
            <QuickActionButton
              icon="plus-circle"
              label="Add Listing"
              onPress={() => navigation.navigate('AddPropertyTab')}
            />
            <QuickActionButton
              icon="clipboard-text"
              label="My Rentals"
              onPress={() => navigation.navigate('ContractsTab')}
              color={colors.info}
            />
            <QuickActionButton
              icon="message-text"
              label="Messages"
              onPress={() => console.log('Messages')}
              color={colors.success}
            />
            <QuickActionButton
              icon="cog"
              label="Settings"
              onPress={() => console.log('Settings')}
              color={colors.gray}
            />
          </View>

          {/* Featured Section */}
          <View style={styles.featuredHeader}>
            <Text style={styles.sectionTitle}>Featured Equipment</Text>
            <TouchableOpacity onPress={() => navigation.navigate('PropertiesTab')}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>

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
                  onViewDetails={() => handleViewDetails(item)}
                  onRent={() => handleRent(item)}
                />
              </View>
            )}
          />

          <View style={{ height: 80 }} />
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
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
  logoutBtn: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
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
    position: 'relative',
    overflow: 'hidden',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.white,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.7)',
    textTransform: 'uppercase',
  },
  statIcon: {
    position: 'absolute',
    right: -5,
    bottom: -5,
    opacity: 0.2,
    margin: 0,
  },
  bodyContainer: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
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
    width: 50,
    height: 50,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionLabel: {
    fontSize: 12,
    color: colors.text,
    textAlign: 'center',
  },
  featuredHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  seeAllText: {
    color: colors.primary,
    fontWeight: '600',
  },
  featuredList: {
    paddingBottom: 20,
  },
});

export default DashboardScreen;