import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useEquipmentList } from '../../hooks/useEquipment';
import colors from '../../themes/colors';
import PropertyCard from '../../components/ui/PropertyCard';
import HomeButton from '../../components/ui/HomeButton';

const PropertiesScreen = () => {
  const navigation = useNavigation();
  
  // Use backend hook to fetch equipment
  const { data: equipment, loading, error, refetch } = useEquipmentList({
    // You can add filters here
    // city: 'Addis Ababa',
    // category: 'construction_machinery',
  });

  const handleViewDetails = (equipment) => {
    navigation.navigate('PropertyDetails', { equipment });
  };

  const handleRent = (equipment) => {
    // Navigate to booking screen
    navigation.navigate('CreateBooking', { equipment });
  };

  // Group equipment by category
  const groupEquipmentByCategory = (equipmentList) => {
    if (!equipmentList) return {};
    return equipmentList.reduce((groups, item) => {
      const category = item.category || 'Other';
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(item);
      return groups;
    }, {});
  };

  const groupedEquipment = groupEquipmentByCategory(equipment);

  // Show loading state
  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading equipment...</Text>
      </View>
    );
  }

  // Show error state
  if (error) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.errorText}>Error loading equipment</Text>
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
      <HomeButton />
      
      {/* Equipment Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Available Equipment</Text>
        <Text style={styles.subtitle}>Browse and rent equipment from verified vendors</Text>
      </View>
      
      {/* Show message if no equipment */}
      {(!equipment || equipment.length === 0) && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No equipment available</Text>
          <Text style={styles.emptySubtext}>Check back later for new listings</Text>
        </View>
      )}
      
      {/* Render equipment by category */}
      {Object.keys(groupedEquipment).map((category) => (
        <View key={category} style={styles.categorySection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{category.replace('_', ' ').toUpperCase()}</Text>
          </View>
          <View style={styles.propertiesGrid}>
            {groupedEquipment[category].map(item => (
              <PropertyCard
                key={item.id}
                property={{
                  id: item.id,
                  name: item.title,
                  owner: item.vendor?.business_name || item.vendor?.full_name || 'Vendor',
                  location: `${item.city}, ${item.region}`,
                  type: item.category,
                  price: item.price_per_day,
                  image: 'tools',
                  featured: item.featured || false,
                  equipment: item, // Pass full equipment data
                }}
                onViewDetails={() => handleViewDetails(item)}
                onRent={() => handleRent(item)}
              />
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
  header: {
    alignItems: 'center',
    marginVertical: 20,
    marginTop: 80, // Add extra margin to account for the home button
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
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
  },
  categorySection: {
    marginBottom: 30,
  },
  sectionHeader: {
    alignItems: 'center',
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 10,
  },
  sectionSubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  propertiesGrid: {
    paddingBottom: 20,
  },
});

export default PropertiesScreen;