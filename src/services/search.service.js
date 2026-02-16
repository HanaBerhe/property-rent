import { supabase } from '../api/supabase/client';
import { handleError } from '../utils/errorHandler';

/**
 * Search & Filter Service - OPTIMIZED
 * Handles equipment search, filtering, and sorting with performance optimizations
 */

/**
 * Search equipment with filters - OPTIMIZED VERSION
 * Uses database function for better performance
 */
export const searchEquipment = async (filters = {}) => {
  try {
    // If using location-based search, use the nearby function
    if (filters.latitude && filters.longitude && filters.useLocation) {
      return searchEquipmentNearby(
        filters.latitude,
        filters.longitude,
        filters.radiusKm || 50,
        filters
      );
    }

    // Use optimized database function if available
    const { data, error } = await supabase.rpc('search_equipment_fast', {
      search_text: filters.searchText || null,
      filter_category: filters.category || null,
      filter_city: filters.city || null,
      filter_region: filters.region || null,
      min_price: filters.minPrice || null,
      max_price: filters.maxPrice || null,
      available_only: filters.availableOnly !== false,
      limit_count: filters.limit || 50,
      offset_count: ((filters.page || 1) - 1) * (filters.limit || 50),
    });

    if (error) {
      console.warn('Optimized search failed, falling back to regular query:', error);
      return fallbackSearch(filters);
    }

    // Filter by withDriver if specified (post-processing since not in DB function)
    let filteredData = data;
    if (filters.withDriver !== null && filters.withDriver !== undefined) {
      filteredData = data.filter(item => item.with_driver === filters.withDriver);
    }

    // Transform data to match expected format
    const transformedData = filteredData.map(item => ({
      id: item.id,
      vendor_id: item.vendor_id,
      title: item.title,
      description: item.description,
      category: item.category,
      subcategory: item.subcategory,
      price_per_day: item.price_per_day,
      daily_rate: item.price_per_day, // Alias for compatibility
      images: item.images,
      city: item.city,
      region: item.region,
      location: `${item.city}, ${item.region}`,
      is_available: item.is_available,
      with_driver: item.with_driver,
      created_at: item.created_at,
      vendor: {
        id: item.vendor_id,
        full_name: item.vendor_name,
        business_name: item.vendor_business_name,
        avatar_url: item.vendor_avatar,
        average_rating: item.vendor_rating,
      },
      averageRating: item.equipment_rating || 0,
      reviewCount: item.review_count || 0,
    }));

    return {
      success: true,
      data: transformedData,
      pagination: {
        page: filters.page || 1,
        limit: filters.limit || 50,
        total: transformedData.length,
      },
    };
  } catch (error) {
    handleError(error, 'Failed to search equipment');
    return {
      success: false,
      data: [],
      error: error.message,
    };
  }
};

/**
 * Search equipment nearby using PostGIS
 */
const searchEquipmentNearby = async (latitude, longitude, radiusKm, filters = {}) => {
  try {
    const { data, error } = await supabase.rpc('search_equipment_nearby', {
      lat: latitude,
      lng: longitude,
      radius_km: radiusKm,
    });

    if (error) {
      console.warn('Nearby search failed, falling back:', error);
      return fallbackSearch(filters);
    }

    // Apply additional filters
    let filteredData = data;

    // Category filter
    if (filters.category && filters.category !== 'all') {
      filteredData = filteredData.filter(item => item.category === filters.category);
    }

    // Price range
    if (filters.minPrice) {
      filteredData = filteredData.filter(item => item.price_per_day >= filters.minPrice);
    }
    if (filters.maxPrice) {
      filteredData = filteredData.filter(item => item.price_per_day <= filters.maxPrice);
    }

    // Availability
    if (filters.availableOnly !== false) {
      filteredData = filteredData.filter(item => item.is_available);
    }

    // Driver option
    if (filters.withDriver !== null && filters.withDriver !== undefined) {
      filteredData = filteredData.filter(item => item.with_driver === filters.withDriver);
    }

    // Text search
    if (filters.searchText) {
      const searchLower = filters.searchText.toLowerCase();
      filteredData = filteredData.filter(
        item =>
          item.title?.toLowerCase().includes(searchLower) ||
          item.description?.toLowerCase().includes(searchLower)
      );
    }

    // Transform data
    const transformedData = filteredData.map(item => ({
      id: item.id,
      vendor_id: item.vendor_id,
      title: item.title,
      description: item.description,
      category: item.category,
      subcategory: item.subcategory,
      price_per_day: item.price_per_day,
      daily_rate: item.price_per_day,
      images: item.images,
      city: item.city,
      region: item.region,
      location: `${item.city}, ${item.region}`,
      is_available: item.is_available,
      with_driver: item.with_driver,
      created_at: item.created_at,
      distance_km: item.distance_km, // Distance from user
      vendor: item.vendor || {
        id: item.vendor_id,
        full_name: item.vendor_name,
        business_name: item.vendor_business_name,
        avatar_url: item.vendor_avatar,
      },
      averageRating: item.average_rating || 0,
      reviewCount: item.total_reviews || 0,
    }));

    return {
      success: true,
      data: transformedData,
      pagination: {
        page: 1,
        limit: transformedData.length,
        total: transformedData.length,
      },
    };
  } catch (error) {
    handleError(error, 'Failed to search nearby equipment');
    return {
      success: false,
      data: [],
      error: error.message,
    };
  }
};

/**
 * Fallback search function (if optimized function not available)
 */
const fallbackSearch = async (filters = {}) => {
  try {
    let query = supabase
      .from('equipment')
      .select(`
        *,
        vendor:profiles!equipment_vendor_id_fkey(
          id, 
          full_name, 
          business_name, 
          phone, 
          avatar_url,
          average_rating
        )
      `)
      .eq('is_active', true)
      .eq('verification_status', 'verified');

    // Text search
    if (filters.searchText) {
      query = query.or(`title.ilike.%${filters.searchText}%,description.ilike.%${filters.searchText}%`);
    }

    // Category filter
    if (filters.category && filters.category !== 'all') {
      query = query.eq('category', filters.category);
    }

    // Location filters
    if (filters.city) {
      query = query.eq('city', filters.city);
    }
    if (filters.region) {
      query = query.eq('region', filters.region);
    }

    // Price range
    if (filters.minPrice) {
      query = query.gte('price_per_day', filters.minPrice);
    }
    if (filters.maxPrice) {
      query = query.lte('price_per_day', filters.maxPrice);
    }

    // Availability filter
    if (filters.availableOnly !== false) {
      query = query.eq('is_available', true);
    }

    // Driver option filter
    if (filters.withDriver !== null && filters.withDriver !== undefined) {
      query = query.eq('with_driver', filters.withDriver);
    }

    // Sorting
    const sortBy = filters.sortBy || 'created_at';
    const sortOrder = filters.sortOrder || 'desc';
    query = query.order(sortBy, { ascending: sortOrder === 'asc' });

    // Pagination
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to);

    const { data, error, count } = await query;

    if (error) throw error;

    // Add location field for compatibility
    const transformedData = data.map(item => ({
      ...item,
      location: `${item.city || 'Unknown'}, ${item.region || 'Ethiopia'}`,
      daily_rate: item.price_per_day,
      averageRating: 0, // Would need separate query for reviews
      reviewCount: 0,
    }));

    return {
      success: true,
      data: transformedData,
      pagination: {
        page,
        limit,
        total: count || transformedData.length,
        totalPages: Math.ceil((count || transformedData.length) / limit),
      },
    };
  } catch (error) {
    throw error;
  }
};

/**
 * Get popular equipment
 */
export const getPopularEquipment = async (limit = 10) => {
  try {
    const { data, error } = await supabase
      .from('equipment')
      .select(`
        *,
        vendor:profiles!equipment_vendor_id_fkey(
          id, 
          full_name, 
          business_name, 
          avatar_url
        )
      `)
      .eq('is_active', true)
      .eq('verification_status', 'verified')
      .eq('is_available', true)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    return {
      success: true,
      data: data.map(item => ({
        ...item,
        location: `${item.city || 'Unknown'}, ${item.region || 'Ethiopia'}`,
        daily_rate: item.price_per_day,
      })),
    };
  } catch (error) {
    handleError(error, 'Failed to fetch popular equipment');
    return {
      success: false,
      data: [],
    };
  }
};

/**
 * Get nearby equipment (requires PostGIS)
 */
export const getNearbyEquipment = async (latitude, longitude, radiusKm = 10) => {
  try {
    const { data, error } = await supabase.rpc('search_equipment_nearby', {
      lat: latitude,
      lng: longitude,
      radius_km: radiusKm,
    });

    if (error) throw error;

    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error('Nearby search failed:', error);
    // Fallback to regular search if PostGIS not available
    return searchEquipment({ availableOnly: true });
  }
};

/**
 * Get equipment categories with counts
 */
export const getCategories = async () => {
  try {
    const { data, error } = await supabase
      .from('equipment')
      .select('category')
      .eq('is_active', true)
      .eq('verification_status', 'verified');

    if (error) throw error;

    // Count by category
    const categoryCounts = data.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    }, {});

    const categories = Object.entries(categoryCounts).map(([name, count]) => ({
      name,
      count,
    }));

    return {
      success: true,
      data: categories,
    };
  } catch (error) {
    handleError(error, 'Failed to fetch categories');
    return {
      success: false,
      data: [],
    };
  }
};

/**
 * Save search (for user preferences)
 */
export const saveSearch = async (userId, searchParams, name) => {
  try {
    const { data, error } = await supabase
      .from('saved_searches')
      .insert({
        user_id: userId,
        name,
        filters: searchParams,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      data,
    };
  } catch (error) {
    handleError(error, 'Failed to save search');
    return {
      success: false,
    };
  }
};

/**
 * Get saved searches
 */
export const getSavedSearches = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('saved_searches')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return {
      success: true,
      data,
    };
  } catch (error) {
    handleError(error, 'Failed to fetch saved searches');
    return {
      success: false,
      data: [],
    };
  }
};

/**
 * Delete saved search
 */
export const deleteSavedSearch = async (searchId) => {
  try {
    const { error } = await supabase
      .from('saved_searches')
      .delete()
      .eq('id', searchId);

    if (error) throw error;

    return { success: true };
  } catch (error) {
    handleError(error, 'Failed to delete saved search');
    return { success: false };
  }
};

/**
 * Refresh equipment browse cache
 * Call this after equipment updates to refresh the materialized view
 */
export const refreshEquipmentCache = async () => {
  try {
    const { error } = await supabase.rpc('refresh_equipment_browse_view');
    
    if (error) throw error;
    
    return { success: true };
  } catch (error) {
    console.error('Failed to refresh equipment cache:', error);
    return { success: false };
  }
};

export default {
  searchEquipment,
  getPopularEquipment,
  getNearbyEquipment,
  getCategories,
  saveSearch,
  getSavedSearches,
  deleteSavedSearch,
  refreshEquipmentCache,
};
