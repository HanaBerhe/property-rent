import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
  Platform,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../themes'; // Assuming themes/index.js exports colors
import SearchBar from '../components/common/SearchBar';
import FilterModal from '../components/common/FilterModal';
import { searchEquipment } from '../services/search.service';
import { fetchWithCache } from '../services/offline.service';
import { handleError } from '../utils/errorHandler';

const { width } = Dimensions.get('window');

const EquipmentBrowseScreen = ({ navigation }) => {
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [activeFilters, setActiveFilters] = useState({
    city: '',
    region: '',
    minPrice: '',
    maxPrice: '',
    availableOnly: true,
    withDriver: null,
    useLocation: false,
    latitude: null,
    longitude: null,
    radiusKm: 50,
  });
  const [filterCount, setFilterCount] = useState(0);

  const categories = [
    { id: 'all', name: 'All', icon: 'apps' },
    { id: 'construction_machinery', name: 'Machinery', icon: 'excavator' },
    { id: 'car', name: 'Vehicles', icon: 'car' },
    { id: 'truck', name: 'Trucks', icon: 'dump-truck' },
    { id: 'field_equipment', name: 'Field Equip', icon: 'hammer-wrench' },
  ];

  useEffect(() => {
    loadEquipment();
  }, [selectedCategory, searchText, activeFilters]);

  useEffect(() => {
    // Count active filters
    let count = 0;
    if (activeFilters.city) count++;
    if (activeFilters.region) count++;
    if (activeFilters.minPrice) count++;
    if (activeFilters.maxPrice) count++;
    if (activeFilters.withDriver !== null) count++;
    if (!activeFilters.availableOnly) count++; // Count if showing unavailable
    if (activeFilters.useLocation) count++; // Count location-based search
    setFilterCount(count);
  }, [activeFilters]);

  const loadEquipment = async () => {
    try {
      setLoading(true);

      const cacheKey = `equipment-${selectedCategory}-${searchText}-${JSON.stringify(activeFilters)}`;
      
      const result = await fetchWithCache(
        cacheKey,
        () => searchEquipment({
          searchText,
          category: selectedCategory,
          city: activeFilters.city || null,
          region: activeFilters.region || null,
          minPrice: activeFilters.minPrice ? parseFloat(activeFilters.minPrice) : null,
          maxPrice: activeFilters.maxPrice ? parseFloat(activeFilters.maxPrice) : null,
          availableOnly: activeFilters.availableOnly,
          withDriver: activeFilters.withDriver,
          useLocation: activeFilters.useLocation,
          latitude: activeFilters.latitude,
          longitude: activeFilters.longitude,
          radiusKm: activeFilters.radiusKm || 50,
          sortBy: 'created_at',
          sortOrder: 'desc',
        }),
        false
      );

      if (result.success) {
        setEquipment(result.data || []);
      }
    } catch (error) {
      handleError(error, 'Failed to load equipment');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const cacheKey = `equipment-${selectedCategory}-${searchText}-${JSON.stringify(activeFilters)}`;
      
      const result = await fetchWithCache(
        cacheKey,
        () => searchEquipment({
          searchText,
          category: selectedCategory,
          city: activeFilters.city || null,
          region: activeFilters.region || null,
          minPrice: activeFilters.minPrice ? parseFloat(activeFilters.minPrice) : null,
          maxPrice: activeFilters.maxPrice ? parseFloat(activeFilters.maxPrice) : null,
          availableOnly: activeFilters.availableOnly,
          withDriver: activeFilters.withDriver,
          useLocation: activeFilters.useLocation,
          latitude: activeFilters.latitude,
          longitude: activeFilters.longitude,
          radiusKm: activeFilters.radiusKm || 50,
          sortBy: 'created_at',
          sortOrder: 'desc',
        }),
        true // FORCE REFRESH
      );

      if (result.success) {
        setEquipment(result.data || []);
      }
    } catch (error) {
      handleError(error, 'Failed to refresh');
    } finally {
      setRefreshing(false);
    }
  };

  const handleApplyFilters = (newFilters) => {
    setActiveFilters(newFilters);
  };

  const handleSearch = (text) => {
    setSearchText(text);
  };

  const handleEquipmentPress = (item) => {
    navigation.navigate('EquipmentDetails', { equipment: item });
  };

  const renderEquipmentCard = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => handleEquipmentPress(item)}
      activeOpacity={0.9}
    >
      <View style={styles.cardImageContainer}>
        <Image
          source={{ uri: item.images?.[0] || 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=500' }}
          style={styles.cardImage}
          resizeMode="cover"
        />
        <View style={styles.priceTag}>
          <Text style={styles.priceText}>ETB {item.price_per_day || item.daily_rate}</Text>
          <Text style={styles.priceUnit}>/day</Text>
        </View>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>Available</Text>
        </View>
      </View>

      <View style={styles.cardContent}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {item.title || item.name}
          </Text>
          <View style={styles.ratingBadge}>
            <MaterialCommunityIcons name="star" size={12} color="#FFD700" />
            <Text style={styles.ratingText}>{item.averageRating?.toFixed(1) || '4.8'}</Text>
          </View>
        </View>

        <Text style={styles.cardLocation} numberOfLines={1}>
          <MaterialCommunityIcons name="map-marker" size={14} color="#666" />
          {' '}{item.location || 'Addis Ababa, Ethiopia'}
          {item.distance_km && ` • ${item.distance_km}km away`}
        </Text>

        <View style={styles.cardDivider} />

        <View style={styles.cardFooter}>
          <TouchableOpacity style={styles.rentButton}>
            <Text style={styles.rentButtonText}>Rent Now</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderCategoryFilter = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.categoryChip,
        selectedCategory === item.id && styles.categoryChipActive,
      ]}
      onPress={() => setSelectedCategory(item.id)}
    >
      <MaterialCommunityIcons
        name={item.icon}
        size={20}
        color={selectedCategory === item.id ? colors.black : '#666'}
      />
      <Text
        style={[
          styles.categoryText,
          selectedCategory === item.id && styles.categoryTextActive,
        ]}
      >
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* Premium Header */}
      <LinearGradient
        colors={['#0F2027', '#203A43', '#2C5364']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.headerTitle}>Find Equipment</Text>
              <Text style={styles.headerSubtitle}>Best machinery for your project</Text>
            </View>
            <TouchableOpacity 
              style={styles.filterButton}
              onPress={() => setFilterModalVisible(true)}
            >
              <MaterialCommunityIcons name="filter-variant" size={24} color="#fff" />
              {filterCount > 0 && (
                <View style={styles.filterBadge}>
                  <Text style={styles.filterBadgeText}>{filterCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Search Bar Embedded in Header */}
          <View style={styles.searchWrapper}>
            <SearchBar
              onSearch={handleSearch}
              placeholder="Search excavators, dozers..."
            />
          </View>
        </SafeAreaView>
      </LinearGradient>

      {/* Categories Horizontal List */}
      <View style={styles.categoryContainer}>
        <FlatList
          data={categories}
          renderItem={renderCategoryFilter}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryListContent}
        />
      </View>

      {/* Equipment List */}
      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Finding best equipment...</Text>
        </View>
      ) : equipment.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="excavator" size={80} color="#E0E0E0" />
          <Text style={styles.emptyText}>No equipment found</Text>
          <Text style={styles.emptySubtext}>
            We couldn't find any items matching your search.
            Try different keywords or filters.
          </Text>
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={handleRefresh}
          >
            <Text style={styles.refreshButtonText}>Refresh</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={equipment}
          renderItem={renderEquipmentCard}
          keyExtractor={(item) => item.id.toString()}
          numColumns={1} // Single column for better visualization of detailed cards
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        />
      )}

      {/* Filter Modal */}
      <FilterModal
        visible={filterModalVisible}
        onClose={() => setFilterModalVisible(false)}
        onApply={handleApplyFilters}
        initialFilters={activeFilters}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  headerGradient: {
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  safeArea: {
    paddingTop: Platform.OS === 'android' ? 40 : 0,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 10,
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    position: 'relative',
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#FF5252',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  filterBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  searchWrapper: {
    paddingHorizontal: 20,
  },
  categoryContainer: {
    marginTop: 16,
    marginBottom: 8,
  },
  categoryListContent: {
    paddingHorizontal: 20,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    backgroundColor: '#fff',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#EFEFEF',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  categoryChipActive: {
    backgroundColor: colors.primary, // Yellow/Gold
    borderColor: colors.primary,
  },
  categoryText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
    marginLeft: 8,
  },
  categoryTextActive: {
    color: '#1a1a1a',
  },
  listContent: {
    padding: 20,
    paddingTop: 10,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 20,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  cardImageContainer: {
    height: 200,
    width: '100%',
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  priceTag: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    backgroundColor: 'rgba(0,0,0,0.75)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  priceText: {
    color: colors.primary, // Gold
    fontSize: 18,
    fontWeight: 'bold',
  },
  priceUnit: {
    color: '#fff',
    fontSize: 12,
    marginLeft: 2,
  },
  statusBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#4CAF50',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  cardContent: {
    padding: 16,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    flex: 1,
    marginRight: 8,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8E1',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F57F17',
    marginLeft: 4,
  },
  cardLocation: {
    fontSize: 14,
    color: '#666',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  rentButton: {
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  rentButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  refreshButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    elevation: 2,
  },
  refreshButtonText: {
    fontWeight: 'bold',
    color: '#1a1a1a',
    fontSize: 16,
  },
});

export default EquipmentBrowseScreen;