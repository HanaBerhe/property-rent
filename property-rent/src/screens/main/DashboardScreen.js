import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { IconButton } from 'react-native-paper';
import colors from '../../themes/colors';
import PropertyCard from '../../components/ui/PropertyCard';
import { clearUser } from '../../store/slices/userSlice';

const DashboardScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { userInfo, stats } = useSelector(state => state.user);
  const { properties } = useSelector(state => state.properties);

  const handleViewDetails = (property) => {
    navigation.navigate('PropertiesTab', {
      screen: 'PropertyDetails',
      params: { property },
    });
  };

  const handleRent = (property) => {
    // Handle rent action
    console.log('Renting property:', property.name);
  };

  const handleLogout = () => {
    dispatch(clearUser());
    navigation.navigate('Hero');
  };

  // Get featured properties
  const featuredProperties = properties.filter(property => property.featured);

  return (
    <ScrollView style={styles.container}>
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
      
      {/* Logout Button */}
      <TouchableOpacity 
        style={styles.logoutButton}
        onPress={handleLogout}
      >
        <IconButton 
          icon="logout" 
          size={24} 
          iconColor={colors.white} 
        />
      </TouchableOpacity>
      
      {/* Dashboard Header */}
      <View style={styles.dashboardHeader}>
        <View style={[styles.profileAvatar, { backgroundColor: colors.primary }]}>
          <Text style={styles.avatarText}>{userInfo.avatar}</Text>
        </View>
        <Text style={styles.profileName}>{userInfo.name}</Text>
        <Text style={styles.profileRole}>{userInfo.role}</Text>
        <Text style={styles.memberSince}>Member since {userInfo.memberSince}</Text>
        
        {/* Stats */}
        <View style={styles.profileStats}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{stats.propertiesListed}</Text>
            <Text style={styles.statLabel}>Properties Listed</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{stats.activeRentals}</Text>
            <Text style={styles.statLabel}>Active Rentals</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>${stats.totalEarnings}</Text>
            <Text style={styles.statLabel}>Total Earnings</Text>
          </View>
        </View>
      </View>
      
      {/* Featured Properties */}
      <Text style={styles.sectionTitle}>Featured Properties</Text>
      <View style={styles.propertiesGrid}>
        {featuredProperties.map(property => (
          <PropertyCard
            key={property.id}
            property={property}
            onViewDetails={handleViewDetails}
            onRent={handleRent}
          />
        ))}
      </View>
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
  logoutButton: {
    position: 'absolute',
    top: 20,
    right: 20,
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
  dashboardHeader: {
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 25,
    marginBottom: 25,
    elevation: 5,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    alignItems: 'center',
  },
  profileAvatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  avatarText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: colors.white,
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 5,
  },
  profileRole: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '500',
    marginBottom: 15,
  },
  memberSince: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 20,
  },
  profileStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 20,
    width: '100%',
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginVertical: 20,
  },
  propertiesGrid: {
    paddingBottom: 20,
  },
});

export default DashboardScreen;