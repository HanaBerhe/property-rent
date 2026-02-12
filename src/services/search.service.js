import { supabase } from '../api/supabase/client';
import { handleError } from '../utils/errorHandler';

/**
 * Search & Filter Service
 * Handles equipment search, filtering, and sorting
 */

/**
 * Search equipment with filters
 */
export const searchEquipment = async (filters = {}) => {
  try {
    let query = supabase
      .from('equipment')
      .select(`
        *,
        vendor:profiles!equipment_vendor_id_fkey(id, full_name, business_name, phone, avatar_url),
        reviews:reviews(rating)
      `);

    // Text search
    if (filters.searchText) {
      query = query.or(`title.ilike.%${filters.searchText}%,description.ilike.%${filters.searchText}%`);
    }

    // Category filter
    if (filters.category && filters.category !== 'all') {
      query = query.eq('category', filters.category);
    }

    // Price range
    if (filters.minPrice) {
      query = query.gte('price_per_day', filters.minPrice);
    }
    if (filters.maxPrice) {
      query = query.lte('price_per_day', filters.maxPrice);
    }

    // Location filter (if using PostGIS)
    if (filters.latitude && filters.longitude && filters.radius) {
      // This requires PostGIS extension
      query = query.rpc('nearby_equipment', {
        lat: filters.latitude,
        long: filters.longitude,
        radius_km: filters.radius,
      });
    }

    // Availability filter
    if (filters.availableOnly) {
      query = query.eq('is_available', true);
    }

    // Rating filter
    if (filters.minRating) {
      // This requires a computed column or separate query
      query = query.gte('average_rating', filters.minRating);
    }

    // Sorting
    const sortBy = filters.sortBy || 'created_at';
    const sortOrder = filters.sortOrder || 'desc';
    query = query.order(sortBy, { ascending: sortOrder === 'asc' });

    // Pagination
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to);

    const { data, error, count } = await query;

    if (error) throw error;

    // Calculate average rating for each equipment
    const equipmentWithRatings = data.map(equipment => ({
      ...equipment,
      averageRating: equipment.reviews?.length > 0
        ? equipment.reviews.reduce((sum, r) => sum + r.rating, 0) / equipment.reviews.length
        : 0,
      reviewCount: equipment.reviews?.length || 0,
    }));

    return {
      success: true,
      data: equipmentWithRatings,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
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
 * Get popular equipment
 */
export const getPopularEquipment = async (limit = 10) => {
  try {
    const { data, error } = await supabase
      .from('equipment')
      .select(`
        *,
        bookings:bookings(count),
        reviews:reviews(rating)
      `)
      .eq('status', 'available')
      .order('view_count', { ascending: false })
      .limit(limit);

    if (error) throw error;

    return {
      success: true,
      data,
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
    const { data, error } = await supabase.rpc('nearby_equipment', {
      lat: latitude,
      long: longitude,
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
      .eq('status', 'available');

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

export default {
  searchEquipment,
  getPopularEquipment,
  getNearbyEquipment,
  getCategories,
  saveSearch,
  getSavedSearches,
  deleteSavedSearch,
};
