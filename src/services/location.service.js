import * as Location from 'expo-location';
import { Alert } from 'react-native';

/**
 * Location Service
 * Handles device location and geolocation features
 */

/**
 * Request location permissions
 */
export const requestLocationPermission = async () => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert(
        'Location Permission',
        'Location permission is required to find equipment near you.',
        [{ text: 'OK' }]
      );
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Location permission error:', error);
    return false;
  }
};

/**
 * Get current device location
 */
export const getCurrentLocation = async () => {
  try {
    const hasPermission = await requestLocationPermission();
    
    if (!hasPermission) {
      return { success: false, error: 'Permission denied' };
    }

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    return {
      success: true,
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      accuracy: location.coords.accuracy,
    };
  } catch (error) {
    console.error('Get location error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Calculate distance between two points (Haversine formula)
 * @param {number} lat1 - Latitude of point 1
 * @param {number} lon1 - Longitude of point 1
 * @param {number} lat2 - Latitude of point 2
 * @param {number} lon2 - Longitude of point 2
 * @returns {number} Distance in kilometers
 */
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return Math.round(distance * 10) / 10; // Round to 1 decimal
};

const toRad = (degrees) => {
  return degrees * (Math.PI / 180);
};

/**
 * Get address from coordinates (reverse geocoding)
 */
export const getAddressFromCoordinates = async (latitude, longitude) => {
  try {
    const addresses = await Location.reverseGeocodeAsync({
      latitude,
      longitude,
    });

    if (addresses && addresses.length > 0) {
      const address = addresses[0];
      return {
        success: true,
        city: address.city || address.subregion || 'Unknown',
        region: address.region || 'Unknown',
        country: address.country || 'Ethiopia',
        formattedAddress: `${address.city || ''}, ${address.region || ''}`.trim(),
      };
    }

    return {
      success: false,
      error: 'No address found',
    };
  } catch (error) {
    console.error('Reverse geocode error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get coordinates from address (forward geocoding)
 */
export const getCoordinatesFromAddress = async (address) => {
  try {
    const locations = await Location.geocodeAsync(address);

    if (locations && locations.length > 0) {
      const location = locations[0];
      return {
        success: true,
        latitude: location.latitude,
        longitude: location.longitude,
      };
    }

    return {
      success: false,
      error: 'Address not found',
    };
  } catch (error) {
    console.error('Geocode error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Check if location services are enabled
 */
export const isLocationEnabled = async () => {
  try {
    const enabled = await Location.hasServicesEnabledAsync();
    return enabled;
  } catch (error) {
    console.error('Check location services error:', error);
    return false;
  }
};

/**
 * Format distance for display
 */
export const formatDistance = (distanceKm) => {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)}m away`;
  } else if (distanceKm < 10) {
    return `${distanceKm.toFixed(1)}km away`;
  } else {
    return `${Math.round(distanceKm)}km away`;
  }
};

export default {
  requestLocationPermission,
  getCurrentLocation,
  calculateDistance,
  getAddressFromCoordinates,
  getCoordinatesFromAddress,
  isLocationEnabled,
  formatDistance,
};
