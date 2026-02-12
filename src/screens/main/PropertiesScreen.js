import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  TextInput,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { IconButton, Chip, Searchbar } from 'react-native-paper';
import { useEquipmentList } from '../../hooks/useEquipment';
import colors from '../../themes/colors';
import PropertyCard from '../../components/ui/PropertyCard';
import HomeButton from '../../components/ui/HomeButton';
import { MOCK_PROPERTIES } from '../../data/mockProperties'; // Import mock data

const CATEGORIES = [
  { label: 'All', value: 'all', icon: 'apps' },
  { label: 'Construction', value: 'construction_machinery', icon: 'excavator' },
  { label: 'Transport', value: 'truck', icon: 'truck' },
  { label: 'Agriculture', value: 'field_equipment', icon: 'tractor' },
  { label: 'Vehicle', value: 'car', icon: 'car' },
];

const PropertiesScreen = () => {
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [displayData, setDisplayData] = useState([]);

  // Use backend hook to fetch equipment
  const { data: equipment, loading, error, refetch } = useEquipmentList({
    category: selectedCategory !== 'all' ? selectedCategory : null,
  });

  // Effect to handle data source (API vs Mock)
  useEffect(() => {
    if (!loading) {
      // If API returns data, use it. Otherwise use Mock data.
      let finalData = (equipment && equipment.length > 0) ? equipment : MOCK_PROPERTIES;

      // Filter by category for Mock data if API failed or was empty
      if ((!equipment || equipment.length === 0) && selectedCategory !== 'all') {
        finalData = finalData.filter(item =>
          item.category === selectedCategory || item.type === selectedCategory
        );
      }

      // Filter by Search Query
      if (searchQuery) {
        finalData = finalData.filter(item =>
          item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.city?.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }

      setDisplayData(finalData);
    }
  }, [equipment, loading, selectedCategory, searchQuery]);

  const handleViewDetails = (item) => {
    navigation.navigate('PropertyDetails', { equipment: item });
  };

  const handleRent = (item) => {
    navigation.navigate('CreateBooking', { equipment: item });
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      {/* Header Title */}
      <View style={styles.titleRow}>
        <View>
          <Text style={styles.title}>Find Equipment</Text>
          <Text style={styles.subtitle}>Rent the best machinery near you</Text>
        </View>
        <TouchableOpacity style={styles.filterBtn}>
          <IconButton icon="tune" size={24} iconColor={colors.black} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <Searchbar
        placeholder="Search excavators, dozers..."
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.searchBar}
        inputStyle={styles.searchInput}
        iconColor={colors.gray}
      />

      {/* Categories */}
      <View style={styles.categoriesContainer}>
        <FlatList
          horizontal
          data={CATEGORIES}
          showsHorizontalScrollIndicator={false}
          keyExtractor={item => item.value}
          contentContainerStyle={styles.categoriesList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.categoryChip,
                selectedCategory === item.value && styles.categoryChipActive
              ]}
              onPress={() => setSelectedCategory(item.value)}
            >
              <IconButton
                icon={item.icon}
                size={20}
                iconColor={selectedCategory === item.value ? colors.black : colors.gray}
                style={styles.categoryIcon}
              />
              <Text style={[
                styles.categoryText,
                selectedCategory === item.value && styles.categoryTextActive
              ]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading equipment...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Remove standard HomeButton if implementing custom header, or keep it floating */}
      {/* <HomeButton />  Consider removing if it clashes with the search bar */}

      <FlatList
        data={displayData}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <PropertyCard
            property={item}
            onViewDetails={() => handleViewDetails(item)}
            onRent={() => handleRent(item)}
          />
        )}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <IconButton icon="alert-circle-outline" size={48} iconColor={colors.gray} />
            <Text style={styles.emptyText}>No equipment found</Text>
            <Text style={styles.emptySubtext}>Try adjusting your search or filters</Text>
          </View>
        }
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refetch} colors={[colors.primary]} />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F7F7', // Lighter background for better contrast
  },
  listContent: {
    padding: 16,
    paddingBottom: 80, // Space for bottom tab bat
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: colors.gray,
  },
  headerContainer: {
    marginBottom: 20,
    paddingTop: 10,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.black,
  },
  subtitle: {
    fontSize: 14,
    color: colors.gray,
    marginTop: 4,
  },
  filterBtn: {
    backgroundColor: colors.white,
    borderRadius: 12,
    elevation: 2,
  },
  searchBar: {
    backgroundColor: colors.white,
    borderRadius: 12,
    marginBottom: 20,
    elevation: 2,
    height: 50,
  },
  searchInput: {
    fontSize: 16,
    alignSelf: 'center', // Fix text alignment in Searchbar
  },
  categoriesContainer: {
    marginBottom: 10,
  },
  categoriesList: {
    paddingRight: 16,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingRight: 16,
    paddingLeft: 4,
    paddingVertical: 4,
    borderRadius: 25,
    marginRight: 10,
    borderWidth: 1,
    borderColor: 'transparent',
    elevation: 1,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primaryDark,
  },
  categoryIcon: {
    margin: 0,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray,
  },
  categoryTextActive: {
    color: colors.black,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 50,
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.gray,
  },
});

export default PropertiesScreen;