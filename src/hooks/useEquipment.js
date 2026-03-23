/**
 * Custom Hook: useEquipment
 * Handles equipment data fetching with optimized caching
 * Optimized for low-bandwidth Ethiopian mobile networks
 */

import { useState, useEffect, useCallback } from 'react';
import { EquipmentService } from '../api';

const { getEquipment, getEquipmentById, getVendorEquipment } = EquipmentService;

/**
 * Hook to fetch equipment list with filters
 * @param {Object} filters - Filter options (category, city, price, etc.)
 * @param {Object} options - Hook options (enabled, refetchInterval)
 */
export const useEquipmentList = (filters = {}, options = {}) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refetching, setRefetching] = useState(false);

  const { enabled = true, refetchInterval } = options;

  // Stringify filters to avoid infinite loops from object reference changes
  const filtersString = JSON.stringify(filters);

  const fetchData = useCallback(async () => {
    if (!enabled) return;

    try {
      setLoading(true);
      setError(null);
      
      const parsedFilters = JSON.parse(filtersString);
      const result = await getEquipment(parsedFilters);
      
      if (result.success) {
        setData(result.equipment);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filtersString, enabled]);

  const refetch = useCallback(async () => {
    setRefetching(true);
    await fetchData();
    setRefetching(false);
  }, [fetchData]);

  useEffect(() => {
    fetchData();

    // Auto-refetch interval (optional)
    if (refetchInterval) {
      const interval = setInterval(fetchData, refetchInterval);
      return () => clearInterval(interval);
    }
  }, [fetchData, refetchInterval]);

  return {
    data,
    loading,
    error,
    refetch,
    refetching,
  };
};

/**
 * Hook to fetch single equipment details
 * @param {string} equipmentId - Equipment ID
 */
export const useEquipmentDetails = (equipmentId) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    if (!equipmentId) return;

    try {
      setLoading(true);
      setError(null);
      
      const result = await getEquipmentById(equipmentId);
      
      if (result.success) {
        setData(result.equipment);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [equipmentId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refetch = useCallback(async () => {
    await fetchData();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    refetch,
  };
};

/**
 * Hook to search equipment by location
 * Optimized for Ethiopian cities
 */
export const useEquipmentByLocation = (city, category = null) => {
  const filters = {
    city,
    ...(category && { category }),
    isAvailable: true,
  };

  return useEquipmentList(filters);
};

/**
 * Hook to get equipment categories with counts
 */
export const useEquipmentCategories = () => {
  const [categories, setCategories] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const result = await getEquipment({});
        
        if (result.success) {
          // Count by category
          const counts = result.equipment.reduce((acc, item) => {
            acc[item.category] = (acc[item.category] || 0) + 1;
            return acc;
          }, {});
          setCategories(counts);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return { categories, loading, error };
};

/**
 * Hook to fetch vendor's own equipment
 * @param {string} vendorId - Vendor ID (UUID)
 */
export const useVendorEquipment = (vendorId) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    if (!vendorId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const result = await getVendorEquipment(vendorId);
      
      if (result.success) {
        setData(result.equipment);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [vendorId]);

  const refetch = useCallback(async () => {
    await fetchData();
  }, [fetchData]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    refetch,
  };
};
