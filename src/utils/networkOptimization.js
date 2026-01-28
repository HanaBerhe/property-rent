/**
 * Network Optimization Utilities
 * Optimized for low-bandwidth Ethiopian mobile networks
 */

import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CACHE_PREFIX = '@ethioz_cache_';
const CACHE_EXPIRY = 5 * 60 * 1000; // 5 minutes

/**
 * Check network connection
 * @returns {Promise<Object>} Network state
 */
export const checkNetworkConnection = async () => {
  try {
    const state = await NetInfo.fetch();
    return {
      isConnected: state.isConnected,
      type: state.type,
      isInternetReachable: state.isInternetReachable,
      details: state.details,
    };
  } catch (error) {
    console.error('Network check error:', error);
    return {
      isConnected: false,
      type: 'unknown',
      isInternetReachable: false,
    };
  }
};

/**
 * Check if connection is slow (2G/3G)
 * @returns {Promise<boolean>}
 */
export const isSlowConnection = async () => {
  try {
    const state = await NetInfo.fetch();
    const slowTypes = ['2g', '3g', 'slow-2g'];
    return slowTypes.includes(state.type?.toLowerCase());
  } catch (error) {
    return false;
  }
};

/**
 * Cache data locally
 * @param {string} key - Cache key
 * @param {any} data - Data to cache
 * @param {number} expiryMs - Expiry time in milliseconds
 */
export const cacheData = async (key, data, expiryMs = CACHE_EXPIRY) => {
  try {
    const cacheKey = CACHE_PREFIX + key;
    const cacheItem = {
      data,
      timestamp: Date.now(),
      expiry: expiryMs,
    };
    await AsyncStorage.setItem(cacheKey, JSON.stringify(cacheItem));
    return { success: true };
  } catch (error) {
    console.error('Cache data error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get cached data
 * @param {string} key - Cache key
 * @returns {Promise<any>} Cached data or null
 */
export const getCachedData = async (key) => {
  try {
    const cacheKey = CACHE_PREFIX + key;
    const cached = await AsyncStorage.getItem(cacheKey);

    if (!cached) return null;

    const cacheItem = JSON.parse(cached);
    const now = Date.now();
    const age = now - cacheItem.timestamp;

    // Check if expired
    if (age > cacheItem.expiry) {
      await AsyncStorage.removeItem(cacheKey);
      return null;
    }

    return cacheItem.data;
  } catch (error) {
    console.error('Get cached data error:', error);
    return null;
  }
};

/**
 * Clear cache
 * @param {string} key - Cache key (optional, clears all if not provided)
 */
export const clearCache = async (key = null) => {
  try {
    if (key) {
      const cacheKey = CACHE_PREFIX + key;
      await AsyncStorage.removeItem(cacheKey);
    } else {
      // Clear all cache
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(k => k.startsWith(CACHE_PREFIX));
      await AsyncStorage.multiRemove(cacheKeys);
    }
    return { success: true };
  } catch (error) {
    console.error('Clear cache error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Fetch with cache
 * Fetches data from API, uses cache if offline or slow connection
 * @param {string} cacheKey - Cache key
 * @param {Function} fetchFn - Function to fetch data
 * @param {Object} options - Options
 */
export const fetchWithCache = async (cacheKey, fetchFn, options = {}) => {
  const {
    forceRefresh = false,
    cacheExpiry = CACHE_EXPIRY,
    useStaleWhileRevalidate = true,
  } = options;

  try {
    // Check network
    const network = await checkNetworkConnection();
    const isSlow = await isSlowConnection();

    // Try cache first if offline or slow
    if (!forceRefresh && (!network.isConnected || isSlow)) {
      const cached = await getCachedData(cacheKey);
      if (cached) {
        return { success: true, data: cached, fromCache: true };
      }
    }

    // Fetch fresh data
    if (network.isConnected) {
      try {
        const data = await fetchFn();

        // Cache the result
        await cacheData(cacheKey, data, cacheExpiry);

        return { success: true, data, fromCache: false };
      } catch (fetchError) {
        // If fetch fails, try cache
        const cached = await getCachedData(cacheKey);
        if (cached) {
          return { success: true, data: cached, fromCache: true, stale: true };
        }
        throw fetchError;
      }
    } else {
      // Offline, use cache
      const cached = await getCachedData(cacheKey);
      if (cached) {
        return { success: true, data: cached, fromCache: true, offline: true };
      }
      throw new Error('No internet connection and no cached data');
    }
  } catch (error) {
    console.error('Fetch with cache error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Optimize image loading for slow networks
 * @param {string} imageUrl - Image URL
 * @param {string} quality - Quality (low, medium, high)
 */
export const optimizeImageUrl = (imageUrl, quality = 'medium') => {
  if (!imageUrl) return null;

  // If using Supabase storage, add transformation parameters
  if (imageUrl.includes('supabase')) {
    const qualityMap = {
      low: 'width=400&quality=60',
      medium: 'width=800&quality=75',
      high: 'width=1200&quality=90',
    };

    const params = qualityMap[quality] || qualityMap.medium;
    const separator = imageUrl.includes('?') ? '&' : '?';
    return `${imageUrl}${separator}${params}`;
  }

  return imageUrl;
};

/**
 * Batch requests to reduce network calls
 * @param {Array<Function>} requests - Array of request functions
 * @param {number} batchSize - Batch size
 */
export const batchRequests = async (requests, batchSize = 3) => {
  const results = [];
  
  for (let i = 0; i < requests.length; i += batchSize) {
    const batch = requests.slice(i, i + batchSize);
    const batchResults = await Promise.allSettled(batch.map(fn => fn()));
    results.push(...batchResults);
  }

  return results;
};

/**
 * Retry failed requests with exponential backoff
 * @param {Function} fn - Function to retry
 * @param {number} maxRetries - Maximum retries
 * @param {number} delay - Initial delay in ms
 */
export const retryWithBackoff = async (fn, maxRetries = 3, delay = 1000) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      
      const backoffDelay = delay * Math.pow(2, i);
      await new Promise(resolve => setTimeout(resolve, backoffDelay));
    }
  }
};

/**
 * Monitor network state changes
 * @param {Function} callback - Callback function
 */
export const monitorNetworkState = (callback) => {
  return NetInfo.addEventListener(state => {
    callback({
      isConnected: state.isConnected,
      type: state.type,
      isInternetReachable: state.isInternetReachable,
    });
  });
};

export default {
  checkNetworkConnection,
  isSlowConnection,
  cacheData,
  getCachedData,
  clearCache,
  fetchWithCache,
  optimizeImageUrl,
  batchRequests,
  retryWithBackoff,
  monitorNetworkState,
};
