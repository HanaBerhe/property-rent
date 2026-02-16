import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../../themes';
import { ETHIOPIAN_CITIES, ETHIOPIAN_REGIONS } from '../../constants/categories';
import { getCurrentLocation } from '../../services/location.service';

const FilterModal = ({ visible, onClose, onApply, initialFilters = {} }) => {
  const [filters, setFilters] = useState({
    city: initialFilters.city || '',
    region: initialFilters.region || '',
    minPrice: initialFilters.minPrice || '',
    maxPrice: initialFilters.maxPrice || '',
    availableOnly: initialFilters.availableOnly !== false,
    withDriver: initialFilters.withDriver || null,
    useLocation: initialFilters.useLocation || false,
    latitude: initialFilters.latitude || null,
    longitude: initialFilters.longitude || null,
    radiusKm: initialFilters.radiusKm || 50,
  });
  const [loadingLocation, setLoadingLocation] = useState(false);

  const handleApply = () => {
    onApply(filters);
    onClose();
  };

  const handleReset = () => {
    const resetFilters = {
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
    };
    setFilters(resetFilters);
    onApply(resetFilters);
    onClose();
  };

  const handleUseMyLocation = async () => {
    setLoadingLocation(true);
    try {
      const result = await getCurrentLocation();
      
      if (result.success) {
        setFilters({
          ...filters,
          useLocation: true,
          latitude: result.latitude,
          longitude: result.longitude,
          city: '', // Clear city/region when using location
          region: '',
        });
        Alert.alert('Success', 'Location detected! Equipment will be sorted by distance.');
      } else {
        Alert.alert('Error', result.error || 'Could not get your location');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to get location');
    } finally {
      setLoadingLocation(false);
    }
  };

  const renderCitySelector = () => (
    <View style={styles.filterSection}>
      <Text style={styles.filterLabel}>City</Text>
      {filters.useLocation ? (
        <View style={styles.locationActiveCard}>
          <MaterialCommunityIcons name="map-marker-radius" size={24} color={colors.primary} />
          <Text style={styles.locationActiveText}>
            Using your location (within {filters.radiusKm}km)
          </Text>
        </View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
            style={[styles.chip, !filters.city && styles.chipActive]}
            onPress={() => setFilters({ ...filters, city: '' })}
          >
            <Text style={[styles.chipText, !filters.city && styles.chipTextActive]}>
              All Cities
            </Text>
          </TouchableOpacity>
          {ETHIOPIAN_CITIES.map((city) => (
            <TouchableOpacity
              key={city}
              style={[styles.chip, filters.city === city && styles.chipActive]}
              onPress={() => setFilters({ ...filters, city })}
            >
              <Text style={[styles.chipText, filters.city === city && styles.chipTextActive]}>
                {city}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );

  const renderRegionSelector = () => (
    <View style={styles.filterSection}>
      <Text style={styles.filterLabel}>Region</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <TouchableOpacity
          style={[styles.chip, !filters.region && styles.chipActive]}
          onPress={() => setFilters({ ...filters, region: '' })}
        >
          <Text style={[styles.chipText, !filters.region && styles.chipTextActive]}>
            All Regions
          </Text>
        </TouchableOpacity>
        {ETHIOPIAN_REGIONS.map((region) => (
          <TouchableOpacity
            key={region}
            style={[styles.chip, filters.region === region && styles.chipActive]}
            onPress={() => setFilters({ ...filters, region })}
          >
            <Text style={[styles.chipText, filters.region === region && styles.chipTextActive]}>
              {region}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderPriceRange = () => (
    <View style={styles.filterSection}>
      <Text style={styles.filterLabel}>Price Range (ETB per day)</Text>
      <View style={styles.priceInputRow}>
        <View style={styles.priceInputContainer}>
          <Text style={styles.priceInputLabel}>Min</Text>
          <TextInput
            style={styles.priceInput}
            value={filters.minPrice}
            onChangeText={(text) => setFilters({ ...filters, minPrice: text })}
            placeholder="0"
            keyboardType="numeric"
            placeholderTextColor="#999"
          />
        </View>
        <Text style={styles.priceSeparator}>—</Text>
        <View style={styles.priceInputContainer}>
          <Text style={styles.priceInputLabel}>Max</Text>
          <TextInput
            style={styles.priceInput}
            value={filters.maxPrice}
            onChangeText={(text) => setFilters({ ...filters, maxPrice: text })}
            placeholder="10000"
            keyboardType="numeric"
            placeholderTextColor="#999"
          />
        </View>
      </View>
    </View>
  );

  const renderAvailabilityToggle = () => (
    <View style={styles.filterSection}>
      <Text style={styles.filterLabel}>Availability</Text>
      <View style={styles.toggleRow}>
        <TouchableOpacity
          style={[styles.toggleButton, filters.availableOnly && styles.toggleButtonActive]}
          onPress={() => setFilters({ ...filters, availableOnly: true })}
        >
          <MaterialCommunityIcons
            name="check-circle"
            size={20}
            color={filters.availableOnly ? colors.white : colors.gray}
          />
          <Text
            style={[
              styles.toggleButtonText,
              filters.availableOnly && styles.toggleButtonTextActive,
            ]}
          >
            Available Only
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleButton, !filters.availableOnly && styles.toggleButtonActive]}
          onPress={() => setFilters({ ...filters, availableOnly: false })}
        >
          <MaterialCommunityIcons
            name="eye"
            size={20}
            color={!filters.availableOnly ? colors.white : colors.gray}
          />
          <Text
            style={[
              styles.toggleButtonText,
              !filters.availableOnly && styles.toggleButtonTextActive,
            ]}
          >
            Show All
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderDriverOption = () => (
    <View style={styles.filterSection}>
      <Text style={styles.filterLabel}>Driver Option</Text>
      <View style={styles.toggleRow}>
        <TouchableOpacity
          style={[styles.toggleButton, filters.withDriver === null && styles.toggleButtonActive]}
          onPress={() => setFilters({ ...filters, withDriver: null })}
        >
          <Text
            style={[
              styles.toggleButtonText,
              filters.withDriver === null && styles.toggleButtonTextActive,
            ]}
          >
            Any
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleButton, filters.withDriver === true && styles.toggleButtonActive]}
          onPress={() => setFilters({ ...filters, withDriver: true })}
        >
          <MaterialCommunityIcons
            name="account-check"
            size={20}
            color={filters.withDriver === true ? colors.white : colors.gray}
          />
          <Text
            style={[
              styles.toggleButtonText,
              filters.withDriver === true && styles.toggleButtonTextActive,
            ]}
          >
            With Driver
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleButton, filters.withDriver === false && styles.toggleButtonActive]}
          onPress={() => setFilters({ ...filters, withDriver: false })}
        >
          <MaterialCommunityIcons
            name="account-off"
            size={20}
            color={filters.withDriver === false ? colors.white : colors.gray}
          />
          <Text
            style={[
              styles.toggleButtonText,
              filters.withDriver === false && styles.toggleButtonTextActive,
            ]}
          >
            Self Drive
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Filter Equipment</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <MaterialCommunityIcons name="close" size={24} color={colors.dark} />
            </TouchableOpacity>
          </View>

          {/* Filters */}
          <ScrollView style={styles.filtersContainer} showsVerticalScrollIndicator={false}>
            {/* Location-based Search */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Search by Location</Text>
              <TouchableOpacity
                style={[
                  styles.locationButton,
                  filters.useLocation && styles.locationButtonActive,
                ]}
                onPress={handleUseMyLocation}
                disabled={loadingLocation}
              >
                {loadingLocation ? (
                  <ActivityIndicator color={colors.white} />
                ) : (
                  <>
                    <MaterialCommunityIcons
                      name="crosshairs-gps"
                      size={20}
                      color={filters.useLocation ? colors.white : colors.primary}
                    />
                    <Text
                      style={[
                        styles.locationButtonText,
                        filters.useLocation && styles.locationButtonTextActive,
                      ]}
                    >
                      {filters.useLocation ? 'Using My Location' : 'Use My Location'}
                    </Text>
                  </>
                )}
              </TouchableOpacity>
              
              {filters.useLocation && (
                <View style={styles.radiusSelector}>
                  <Text style={styles.radiusLabel}>Search Radius</Text>
                  <View style={styles.radiusOptions}>
                    {[10, 25, 50, 100].map((radius) => (
                      <TouchableOpacity
                        key={radius}
                        style={[
                          styles.radiusChip,
                          filters.radiusKm === radius && styles.radiusChipActive,
                        ]}
                        onPress={() => setFilters({ ...filters, radiusKm: radius })}
                      >
                        <Text
                          style={[
                            styles.radiusChipText,
                            filters.radiusKm === radius && styles.radiusChipTextActive,
                          ]}
                        >
                          {radius}km
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}
              
              {filters.useLocation && (
                <TouchableOpacity
                  style={styles.clearLocationButton}
                  onPress={() =>
                    setFilters({
                      ...filters,
                      useLocation: false,
                      latitude: null,
                      longitude: null,
                    })
                  }
                >
                  <MaterialCommunityIcons name="close-circle" size={16} color={colors.danger} />
                  <Text style={styles.clearLocationText}>Clear Location</Text>
                </TouchableOpacity>
              )}
            </View>

            {!filters.useLocation && (
              <>
                {renderCitySelector()}
                {renderRegionSelector()}
              </>
            )}
            
            {renderPriceRange()}
            {renderAvailabilityToggle()}
            {renderDriverOption()}
          </ScrollView>

          {/* Footer Actions */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
              <MaterialCommunityIcons name="refresh" size={20} color={colors.gray} />
              <Text style={styles.resetButtonText}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
              <MaterialCommunityIcons name="check" size={20} color={colors.white} />
              <Text style={styles.applyButtonText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.dark,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  filtersContainer: {
    padding: 20,
  },
  filterSection: {
    marginBottom: 24,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.dark,
    marginBottom: 12,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 14,
    color: colors.gray,
    fontWeight: '500',
  },
  chipTextActive: {
    color: colors.black,
    fontWeight: '600',
  },
  priceInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceInputContainer: {
    flex: 1,
  },
  priceInputLabel: {
    fontSize: 12,
    color: colors.gray,
    marginBottom: 6,
  },
  priceInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: colors.dark,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  priceSeparator: {
    fontSize: 18,
    color: colors.gray,
    marginHorizontal: 12,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 8,
  },
  toggleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  toggleButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  toggleButtonText: {
    fontSize: 14,
    color: colors.gray,
    fontWeight: '500',
    marginLeft: 6,
  },
  toggleButtonTextActive: {
    color: colors.black,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    gap: 12,
  },
  resetButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.gray,
    marginLeft: 6,
  },
  applyButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: colors.primary,
    elevation: 2,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.white,
    marginLeft: 6,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: 'rgba(255,152,0,0.1)',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  locationButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  locationButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
    marginLeft: 8,
  },
  locationButtonTextActive: {
    color: colors.white,
  },
  locationActiveCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,152,0,0.1)',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  locationActiveText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    color: colors.dark,
    fontWeight: '500',
  },
  radiusSelector: {
    marginTop: 16,
  },
  radiusLabel: {
    fontSize: 14,
    color: colors.gray,
    marginBottom: 8,
  },
  radiusOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  radiusChip: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  radiusChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  radiusChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray,
  },
  radiusChipTextActive: {
    color: colors.black,
  },
  clearLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    paddingVertical: 8,
  },
  clearLocationText: {
    fontSize: 14,
    color: colors.danger,
    marginLeft: 6,
    fontWeight: '500',
  },
});

export default FilterModal;
