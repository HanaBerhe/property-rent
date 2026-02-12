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
} from 'react-native';
import { colors, typography, spacing } from '../themes';
import SearchBar from '../components/common/SearchBar';
import { searchEquipment } from '../services/search.service';
import { fetchWithCache } from '../services/offline.service';
import { handleError } from '../utils/errorHandler';

const EquipmentBrowseScreen = ({ navigation }) => {
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    { id: 'all', name: 'All', icon: '🏗️' },
    { id: 'car', name: 'Cars', icon: '🚗' },
    { id: 'construction_machinery', name: 'Machinery', icon: '🚜' },
    { id: 'truck', name: 'Trucks', icon: '🚚' },
    { id: 'field_equipment', name: 'Field', icon: '⚙️' },
  ];

  useEffect(() => {
    loadEquipment();
  }, [selectedCategory, searchText]);

  const loadEquipment = async () => {
    try {
      setLoading(true);
      
      const result = await fetchWithCache(
        `equipment-${selectedCategory}-${searchText}`,
        () => searchEquipment({
          searchText,
          category: selectedCategory,
          availableOnly: true,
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
    // FORCE REFRESH: Pass true as the third argument to bypass cache
    try {
      const result = await fetchWithCache(
        `equipment-${selectedCategory}-${searchText}`,
        () => searchEquipment({
          searchText,
          category: selectedCategory,
          availableOnly: true,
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
      <Image
        source={{ uri: item.images?.[0] || 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=400' }}
        style={styles.cardImage}
        resizeMode="cover"
      />
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {item.title || item.name}
        </Text>
        <Text style={styles.cardCategory}>{item.category?.replace('_', ' ')}</Text>
        <View style={styles.cardFooter}>
          <View>
            <Text style={styles.cardPrice}>ETB {item.price_per_day || item.daily_rate}</Text>
            <Text style={styles.cardPriceLabel}>per day</Text>
          </View>
          <View style={styles.ratingContainer}>
            <Text style={styles.ratingIcon}>⭐</Text>
            <Text style={styles.ratingText}>
              {item.averageRating?.toFixed(1) || 'New'}
            </Text>
          </View>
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
      <Text style={styles.categoryIcon}>{item.icon}</Text>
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
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Browse Equipment</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>✕</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar with Filter */}
      <View style={styles.searchContainer}>
        <SearchBar
          onSearch={handleSearch}
          placeholder="Search equipment..."
          onFilterPress={() => {/* TODO: Open filter modal */}}
        />
      </View>

      {/* Selected Category Display */}
      {selectedCategory !== 'all' && (
        <View style={styles.selectedCategoryContainer}>
          <Text style={styles.selectedCategoryText}>
            {categories.find(c => c.id === selectedCategory)?.icon} {categories.find(c => c.id === selectedCategory)?.name}
          </Text>
          <TouchableOpacity onPress={() => setSelectedCategory('all')}>
            <Text style={styles.clearFilterText}>Clear ✕</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Equipment List */}
      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading equipment...</Text>
        </View>
      ) : equipment.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🔍</Text>
          <Text style={styles.emptyText}>No equipment found</Text>
          <Text style={styles.emptySubtext}>
            Try adjusting your search or filters
          </Text>
        </View>
      ) : (
        <FlatList
          data={equipment}
          renderItem={renderEquipmentCard}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[colors.primary]}
            />
          }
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0A0A0A',
  },
  backButton: {
    fontSize: 28,
    color: '#666',
    fontWeight: '300',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  selectedCategoryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#FFF8E1',
    borderBottomWidth: 1,
    borderBottomColor: '#FFE082',
  },
  selectedCategoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0A0A0A',
  },
  clearFilterText: {
    fontSize: 14,
    color: '#FF9800',
    fontWeight: '600',
  },
  categoryList: {
    backgroundColor: colors.white,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  categoryListContent: {
    paddingHorizontal: 20,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    marginRight: 8,
  },
  categoryChipActive: {
    backgroundColor: '#FF9800',
  },
  categoryIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  categoryText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  categoryTextActive: {
    color: '#0A0A0A',
    fontWeight: '600',
  },
  listContent: {
    padding: 12,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  card: {
    flex: 1,
    maxWidth: '48%',
    backgroundColor: colors.white,
    borderRadius: 12,
    marginHorizontal: 4,
    marginBottom: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  cardImage: {
    width: '100%',
    height: 140,
    backgroundColor: '#E0E0E0',
  },
  cardContent: {
    padding: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0A0A0A',
    marginBottom: 4,
    lineHeight: 20,
  },
  cardCategory: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
    textTransform: 'capitalize',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  cardPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FF9800',
  },
  cardPriceLabel: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8E1',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
  },
  ratingIcon: {
    fontSize: 12,
    marginRight: 3,
  },
  ratingText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0A0A0A',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
  },
});

export default EquipmentBrowseScreen;
