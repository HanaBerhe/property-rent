import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { handleError, showWarning, showSuccess } from '../utils/errorHandler';

/**
 * Offline Support Service
 * Handles caching, offline queue, and sync
 */

const CACHE_PREFIX = '@ethioz_rent_cache_';
const QUEUE_KEY = '@ethioz_rent_offline_queue';
const CACHE_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Check network status
 */
export const checkNetworkStatus = async () => {
  const state = await NetInfo.fetch();
  return state.isConnected;
};

/**
 * Listen to network changes
 */
export const subscribeToNetworkChanges = (callback) => {
  return NetInfo.addEventListener(state => {
    callback(state.isConnected);
  });
};

/**
 * Cache data
 */
export const cacheData = async (key, data, expiryMs = CACHE_EXPIRY) => {
  try {
    const cacheItem = {
      data,
      timestamp: Date.now(),
      expiry: Date.now() + expiryMs,
    };
    await AsyncStorage.setItem(CACHE_PREFIX + key, JSON.stringify(cacheItem));
    return true;
  } catch (error) {
    console.error('Cache write failed:', error);
    return false;
  }
};

/**
 * Get cached data
 */
export const getCachedData = async (key) => {
  try {
    const cached = await AsyncStorage.getItem(CACHE_PREFIX + key);
    if (!cached) return null;

    const cacheItem = JSON.parse(cached);

    // Check if expired
    if (Date.now() > cacheItem.expiry) {
      await AsyncStorage.removeItem(CACHE_PREFIX + key);
      return null;
    }

    return cacheItem.data;
  } catch (error) {
    console.error('Cache read failed:', error);
    return null;
  }
};

/**
 * Clear specific cache
 */
export const clearCache = async (key) => {
  try {
    await AsyncStorage.removeItem(CACHE_PREFIX + key);
    return true;
  } catch (error) {
    console.error('Cache clear failed:', error);
    return false;
  }
};

/**
 * Clear all cache
 */
export const clearAllCache = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const cacheKeys = keys.filter(key => key.startsWith(CACHE_PREFIX));
    await AsyncStorage.multiRemove(cacheKeys);
    return true;
  } catch (error) {
    console.error('Clear all cache failed:', error);
    return false;
  }
};

/**
 * Add request to offline queue
 */
export const queueOfflineRequest = async (request) => {
  try {
    const queue = await getOfflineQueue();
    queue.push({
      ...request,
      timestamp: Date.now(),
      id: Date.now().toString(),
    });
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
    showWarning('Request queued. Will sync when online.');
    return true;
  } catch (error) {
    console.error('Queue request failed:', error);
    return false;
  }
};

/**
 * Get offline queue
 */
export const getOfflineQueue = async () => {
  try {
    const queue = await AsyncStorage.getItem(QUEUE_KEY);
    return queue ? JSON.parse(queue) : [];
  } catch (error) {
    console.error('Get queue failed:', error);
    return [];
  }
};

/**
 * Process offline queue
 */
export const processOfflineQueue = async (apiFunction) => {
  try {
    const isOnline = await checkNetworkStatus();
    if (!isOnline) {
      return { success: false, message: 'Still offline' };
    }

    const queue = await getOfflineQueue();
    if (queue.length === 0) {
      return { success: true, processed: 0 };
    }

    let processed = 0;
    let failed = 0;
    const remainingQueue = [];

    for (const request of queue) {
      try {
        await apiFunction(request);
        processed++;
      } catch (error) {
        console.error('Failed to process queued request:', error);
        failed++;
        remainingQueue.push(request);
      }
    }

    // Update queue with failed requests
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(remainingQueue));

    if (processed > 0) {
      showSuccess(`Synced ${processed} offline request(s)`);
    }

    if (failed > 0) {
      showWarning(`${failed} request(s) failed to sync`);
    }

    return {
      success: true,
      processed,
      failed,
      remaining: remainingQueue.length,
    };
  } catch (error) {
    handleError(error, 'Failed to process offline queue');
    return { success: false };
  }
};

/**
 * Clear offline queue
 */
export const clearOfflineQueue = async () => {
  try {
    await AsyncStorage.removeItem(QUEUE_KEY);
    return true;
  } catch (error) {
    console.error('Clear queue failed:', error);
    return false;
  }
};

/**
 * Fetch with cache fallback
 */
export const fetchWithCache = async (cacheKey, fetchFunction, forceRefresh = false) => {
  try {
    const isOnline = await checkNetworkStatus();

    // Try cache first if offline or not forcing refresh
    if (!isOnline || !forceRefresh) {
      const cached = await getCachedData(cacheKey);
      if (cached) {
        return {
          success: true,
          data: cached,
          fromCache: true,
        };
      }
    }

    // If offline and no cache, return error
    if (!isOnline) {
      return {
        success: false,
        error: 'No internet connection and no cached data',
        fromCache: false,
      };
    }

    // Fetch fresh data
    const result = await fetchFunction();

    if (result.success && result.data) {
      await cacheData(cacheKey, result.data);
    }

    return {
      ...result,
      fromCache: false,
    };
  } catch (error) {
    // Try cache on error
    const cached = await getCachedData(cacheKey);
    if (cached) {
      return {
        success: true,
        data: cached,
        fromCache: true,
        error: 'Using cached data due to error',
      };
    }

    handleError(error);
    return {
      success: false,
      error: error.message,
      fromCache: false,
    };
  }
};

export default {
  checkNetworkStatus,
  subscribeToNetworkChanges,
  cacheData,
  getCachedData,
  clearCache,
  clearAllCache,
  queueOfflineRequest,
  getOfflineQueue,
  processOfflineQueue,
  clearOfflineQueue,
  fetchWithCache,
};
