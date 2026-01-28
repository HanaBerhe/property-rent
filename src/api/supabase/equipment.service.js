import { supabase } from './client';

/**
 * Equipment/Vehicle Management Service
 * Handles CRUD operations for equipment listings
 */

// ============================================
// EQUIPMENT CRUD
// ============================================

/**
 * Get all available equipment with filters
 * @param {Object} filters - Filter options
 */
export const getEquipment = async (filters = {}) => {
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

    // Apply filters
    if (filters.category) {
      query = query.eq('category', filters.category);
    }

    if (filters.city) {
      query = query.eq('city', filters.city);
    }

    if (filters.region) {
      query = query.eq('region', filters.region);
    }

    if (filters.isAvailable !== undefined) {
      query = query.eq('is_available', filters.isAvailable);
    }

    if (filters.withDriver !== undefined) {
      query = query.eq('with_driver', filters.withDriver);
    }

    if (filters.minPrice) {
      query = query.gte('price_per_day', filters.minPrice);
    }

    if (filters.maxPrice) {
      query = query.lte('price_per_day', filters.maxPrice);
    }

    if (filters.search) {
      query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
    }

    // Sorting
    const sortBy = filters.sortBy || 'created_at';
    const sortOrder = filters.sortOrder || 'desc';
    query = query.order(sortBy, { ascending: sortOrder === 'asc' });

    const { data, error } = await query;

    if (error) throw error;

    return {
      success: true,
      equipment: data,
    };
  } catch (error) {
    console.error('Get equipment error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get equipment by ID
 */
export const getEquipmentById = async (equipmentId) => {
  try {
    const { data, error } = await supabase
      .from('equipment')
      .select(`
        *,
        vendor:profiles!equipment_vendor_id_fkey(
          id,
          full_name,
          business_name,
          phone,
          email,
          avatar_url,
          city,
          region,
          member_since
        ),
        reviews(
          id,
          rating,
          review_text,
          created_at,
          reviewer:profiles!reviews_reviewer_id_fkey(
            full_name,
            avatar_url
          )
        )
      `)
      .eq('id', equipmentId)
      .single();

    if (error) throw error;

    return {
      success: true,
      equipment: data,
    };
  } catch (error) {
    console.error('Get equipment by ID error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get vendor's equipment
 */
export const getVendorEquipment = async (vendorId) => {
  try {
    const { data, error } = await supabase
      .from('equipment')
      .select('*')
      .eq('vendor_id', vendorId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return {
      success: true,
      equipment: data,
    };
  } catch (error) {
    console.error('Get vendor equipment error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Create new equipment listing
 */
export const createEquipment = async (equipmentData) => {
  try {
    const { data, error } = await supabase
      .from('equipment')
      .insert([equipmentData])
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      equipment: data,
      message: 'Equipment listed successfully. Pending admin verification.',
    };
  } catch (error) {
    console.error('Create equipment error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Update equipment
 */
export const updateEquipment = async (equipmentId, updates) => {
  try {
    const { data, error } = await supabase
      .from('equipment')
      .update(updates)
      .eq('id', equipmentId)
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      equipment: data,
      message: 'Equipment updated successfully',
    };
  } catch (error) {
    console.error('Update equipment error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Delete equipment (soft delete by setting is_active to false)
 */
export const deleteEquipment = async (equipmentId) => {
  try {
    const { error } = await supabase
      .from('equipment')
      .update({ is_active: false })
      .eq('id', equipmentId);

    if (error) throw error;

    return {
      success: true,
      message: 'Equipment deleted successfully',
    };
  } catch (error) {
    console.error('Delete equipment error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Toggle equipment availability
 */
export const toggleEquipmentAvailability = async (equipmentId, isAvailable) => {
  try {
    const { data, error } = await supabase
      .from('equipment')
      .update({ is_available: isAvailable })
      .eq('id', equipmentId)
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      equipment: data,
      message: `Equipment marked as ${isAvailable ? 'available' : 'unavailable'}`,
    };
  } catch (error) {
    console.error('Toggle availability error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// SEARCH & DISCOVERY
// ============================================

/**
 * Search equipment by location (using PostGIS)
 * @param {number} latitude
 * @param {number} longitude
 * @param {number} radiusKm - Search radius in kilometers
 */
export const searchEquipmentByLocation = async (latitude, longitude, radiusKm = 50) => {
  try {
    const { data, error } = await supabase.rpc('search_equipment_nearby', {
      lat: latitude,
      lng: longitude,
      radius_km: radiusKm,
    });

    if (error) throw error;

    return {
      success: true,
      equipment: data,
    };
  } catch (error) {
    console.error('Location search error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get equipment categories with counts
 */
export const getEquipmentCategories = async () => {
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

    return {
      success: true,
      categories: categoryCounts,
    };
  } catch (error) {
    console.error('Get categories error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// IMAGE UPLOAD
// ============================================

/**
 * Upload equipment image
 */
export const uploadEquipmentImage = async (equipmentId, imageUri, imageName) => {
  try {
    // Convert image URI to blob
    const response = await fetch(imageUri);
    const blob = await response.blob();

    const filePath = `${equipmentId}/${imageName}`;

    const { data, error } = await supabase.storage
      .from('equipment-images')
      .upload(filePath, blob, {
        contentType: 'image/jpeg',
        upsert: true,
      });

    if (error) throw error;

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('equipment-images')
      .getPublicUrl(filePath);

    return {
      success: true,
      url: urlData.publicUrl,
      path: filePath,
    };
  } catch (error) {
    console.error('Upload image error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Delete equipment image
 */
export const deleteEquipmentImage = async (imagePath) => {
  try {
    const { error } = await supabase.storage
      .from('equipment-images')
      .remove([imagePath]);

    if (error) throw error;

    return {
      success: true,
      message: 'Image deleted successfully',
    };
  } catch (error) {
    console.error('Delete image error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// ADMIN FUNCTIONS
// ============================================

/**
 * Verify equipment (Admin only)
 */
export const verifyEquipment = async (equipmentId, verifiedBy, status = 'verified') => {
  try {
    const { data, error } = await supabase
      .from('equipment')
      .update({
        verification_status: status,
        verified_at: new Date().toISOString(),
        verified_by: verifiedBy,
      })
      .eq('id', equipmentId)
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      equipment: data,
      message: `Equipment ${status}`,
    };
  } catch (error) {
    console.error('Verify equipment error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get pending equipment for verification (Admin only)
 */
export const getPendingEquipment = async () => {
  try {
    const { data, error } = await supabase
      .from('equipment')
      .select(`
        *,
        vendor:profiles!equipment_vendor_id_fkey(
          full_name,
          business_name,
          phone
        )
      `)
      .eq('verification_status', 'pending')
      .order('created_at', { ascending: true });

    if (error) throw error;

    return {
      success: true,
      equipment: data,
    };
  } catch (error) {
    console.error('Get pending equipment error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

export default {
  getEquipment,
  getEquipmentById,
  getVendorEquipment,
  createEquipment,
  updateEquipment,
  deleteEquipment,
  toggleEquipmentAvailability,
  searchEquipmentByLocation,
  getEquipmentCategories,
  uploadEquipmentImage,
  deleteEquipmentImage,
  verifyEquipment,
  getPendingEquipment,
};
