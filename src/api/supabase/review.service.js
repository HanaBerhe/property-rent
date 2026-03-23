import { supabase } from './client';

/**
 * Review and Rating Service
 * Handles reviews, ratings, and feedback management
 */

// ============================================
// REVIEW CRUD
// ============================================

/**
 * Create a review
 */
export const createReview = async (reviewData) => {
  try {
    const {
      bookingId,
      reviewerId,
      revieweeId,
      equipmentId,
      rating,
      reviewText = '',
      communicationRating = null,
      conditionRating = null,
      valueRating = null,
    } = reviewData;

    // Check if review already exists
    const { data: existing } = await supabase
      .from('reviews')
      .select('id')
      .eq('booking_id', bookingId)
      .eq('reviewer_id', reviewerId)
      .single();

    if (existing) {
      return {
        success: false,
        error: 'You have already reviewed this booking',
      };
    }

    // Create review
    const { data, error } = await supabase
      .from('reviews')
      .insert([
        {
          booking_id: bookingId,
          reviewer_id: reviewerId,
          reviewee_id: revieweeId,
          equipment_id: equipmentId,
          rating,
          review_text: reviewText,
          communication_rating: communicationRating,
          condition_rating: conditionRating,
          value_rating: valueRating,
        },
      ])
      .select(`
        *,
        reviewer:profiles!reviews_reviewer_id_fkey(full_name, avatar_url),
        reviewee:profiles!reviews_reviewee_id_fkey(full_name, business_name)
      `)
      .single();

    if (error) throw error;

    // Update reviewee's average rating
    await updateUserRating(revieweeId);

    // Update equipment rating if applicable
    if (equipmentId) {
      await updateEquipmentRating(equipmentId);
    }

    // Notify reviewee
    await createNotification({
      userId: revieweeId,
      title: 'New Review',
      message: `You received a ${rating}-star review`,
      type: 'review',
    });

    return {
      success: true,
      review: data,
      message: 'Review submitted successfully',
    };
  } catch (error) {
    console.error('Create review error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get review by ID
 */
export const getReviewById = async (reviewId) => {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select(`
        *,
        reviewer:profiles!reviews_reviewer_id_fkey(full_name, avatar_url),
        reviewee:profiles!reviews_reviewee_id_fkey(full_name, business_name, avatar_url),
        equipment(title, category),
        booking(start_date, end_date)
      `)
      .eq('id', reviewId)
      .single();

    if (error) throw error;

    return {
      success: true,
      review: data,
    };
  } catch (error) {
    console.error('Get review error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get reviews for a user (received reviews)
 */
export const getUserReviews = async (userId, filters = {}) => {
  try {
    let query = supabase
      .from('reviews')
      .select(`
        *,
        reviewer:profiles!reviews_reviewer_id_fkey(full_name, avatar_url),
        equipment(title, category),
        booking(start_date, end_date)
      `)
      .eq('reviewee_id', userId)
      .eq('is_visible', true)
      .order('created_at', { ascending: false });

    if (filters.minRating) {
      query = query.gte('rating', filters.minRating);
    }

    if (filters.maxRating) {
      query = query.lte('rating', filters.maxRating);
    }

    const { data, error } = await query;

    if (error) throw error;

    return {
      success: true,
      reviews: data,
    };
  } catch (error) {
    console.error('Get user reviews error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get reviews for equipment
 */
export const getEquipmentReviews = async (equipmentId) => {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select(`
        *,
        reviewer:profiles!reviews_reviewer_id_fkey(full_name, avatar_url),
        booking(start_date, end_date)
      `)
      .eq('equipment_id', equipmentId)
      .eq('is_visible', true)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return {
      success: true,
      reviews: data,
    };
  } catch (error) {
    console.error('Get equipment reviews error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get reviews by reviewer (reviews given by user)
 */
export const getReviewsByReviewer = async (reviewerId) => {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select(`
        *,
        reviewee:profiles!reviews_reviewee_id_fkey(full_name, business_name, avatar_url),
        equipment(title, category),
        booking(start_date, end_date)
      `)
      .eq('reviewer_id', reviewerId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return {
      success: true,
      reviews: data,
    };
  } catch (error) {
    console.error('Get reviews by reviewer error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// REVIEW MANAGEMENT
// ============================================

/**
 * Update review
 */
export const updateReview = async (reviewId, updates) => {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .update(updates)
      .eq('id', reviewId)
      .select()
      .single();

    if (error) throw error;

    // Update ratings if rating changed
    if (updates.rating) {
      const review = await getReviewById(reviewId);
      if (review.success) {
        await updateUserRating(review.review.reviewee_id);
        if (review.review.equipment_id) {
          await updateEquipmentRating(review.review.equipment_id);
        }
      }
    }

    return {
      success: true,
      review: data,
      message: 'Review updated successfully',
    };
  } catch (error) {
    console.error('Update review error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Delete review
 */
export const deleteReview = async (reviewId) => {
  try {
    // Get review details before deleting
    const reviewResult = await getReviewById(reviewId);
    if (!reviewResult.success) throw new Error('Review not found');

    const { reviewee_id, equipment_id } = reviewResult.review;

    // Delete review
    const { error } = await supabase
      .from('reviews')
      .delete()
      .eq('id', reviewId);

    if (error) throw error;

    // Update ratings
    await updateUserRating(reviewee_id);
    if (equipment_id) {
      await updateEquipmentRating(equipment_id);
    }

    return {
      success: true,
      message: 'Review deleted successfully',
    };
  } catch (error) {
    console.error('Delete review error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Respond to review (reviewee response)
 */
export const respondToReview = async (reviewId, responseText) => {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .update({
        response_text: responseText,
        responded_at: new Date().toISOString(),
      })
      .eq('id', reviewId)
      .select(`
        *,
        reviewer:profiles!reviews_reviewer_id_fkey(id)
      `)
      .single();

    if (error) throw error;

    // Notify reviewer
    await createNotification({
      userId: data.reviewer.id,
      title: 'Review Response',
      message: 'The vendor responded to your review',
      type: 'review',
    });

    return {
      success: true,
      review: data,
      message: 'Response added successfully',
    };
  } catch (error) {
    console.error('Respond to review error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Flag review (report inappropriate content)
 */
export const flagReview = async (reviewId, flagReason) => {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .update({
        is_flagged: true,
        flag_reason: flagReason,
      })
      .eq('id', reviewId)
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      review: data,
      message: 'Review flagged for moderation',
    };
  } catch (error) {
    console.error('Flag review error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Hide/Show review (Admin)
 */
export const toggleReviewVisibility = async (reviewId, isVisible) => {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .update({ is_visible: isVisible })
      .eq('id', reviewId)
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      review: data,
      message: `Review ${isVisible ? 'shown' : 'hidden'} successfully`,
    };
  } catch (error) {
    console.error('Toggle review visibility error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// RATING CALCULATIONS
// ============================================

/**
 * Update user's average rating
 */
const updateUserRating = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('rating')
      .eq('reviewee_id', userId)
      .eq('is_visible', true);

    if (error) throw error;

    if (data.length === 0) {
      await supabase
        .from('profiles')
        .update({
          average_rating: 0,
          total_reviews: 0,
        })
        .eq('id', userId);
      return;
    }

    const averageRating = data.reduce((sum, r) => sum + r.rating, 0) / data.length;

    await supabase
      .from('profiles')
      .update({
        average_rating: averageRating.toFixed(2),
        total_reviews: data.length,
      })
      .eq('id', userId);
  } catch (error) {
    console.error('Update user rating error:', error);
  }
};

/**
 * Update equipment's average rating
 */
const updateEquipmentRating = async (equipmentId) => {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('rating')
      .eq('equipment_id', equipmentId)
      .eq('is_visible', true);

    if (error) throw error;

    if (data.length === 0) {
      await supabase
        .from('equipment')
        .update({
          average_rating: 0,
          total_reviews: 0,
        })
        .eq('id', equipmentId);
      return;
    }

    const averageRating = data.reduce((sum, r) => sum + r.rating, 0) / data.length;

    await supabase
      .from('equipment')
      .update({
        average_rating: averageRating.toFixed(2),
        total_reviews: data.length,
      })
      .eq('id', equipmentId);
  } catch (error) {
    console.error('Update equipment rating error:', error);
  }
};

/**
 * Get rating statistics for a user
 */
export const getUserRatingStatistics = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('rating, communication_rating, condition_rating, value_rating')
      .eq('reviewee_id', userId)
      .eq('is_visible', true);

    if (error) throw error;

    if (data.length === 0) {
      return {
        success: true,
        statistics: {
          totalReviews: 0,
          averageRating: 0,
          ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        },
      };
    }

    const ratingDistribution = data.reduce((acc, review) => {
      acc[review.rating] = (acc[review.rating] || 0) + 1;
      return acc;
    }, { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 });

    const averageRating = data.reduce((sum, r) => sum + r.rating, 0) / data.length;

    const stats = {
      totalReviews: data.length,
      averageRating: averageRating.toFixed(2),
      ratingDistribution,
      averageCommunication: calculateAverage(data, 'communication_rating'),
      averageCondition: calculateAverage(data, 'condition_rating'),
      averageValue: calculateAverage(data, 'value_rating'),
    };

    return {
      success: true,
      statistics: stats,
    };
  } catch (error) {
    console.error('Get rating statistics error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Calculate average for a specific rating field
 */
const calculateAverage = (data, field) => {
  const validRatings = data.filter(r => r[field] !== null);
  if (validRatings.length === 0) return null;
  
  const sum = validRatings.reduce((acc, r) => acc + r[field], 0);
  return (sum / validRatings.length).toFixed(2);
};

/**
 * Create notification (internal helper)
 */
const createNotification = async (notificationData) => {
  try {
    await supabase.from('notifications').insert([notificationData]);
  } catch (error) {
    console.error('Create notification error:', error);
  }
};

/**
 * Check if user can review a booking
 */
export const canReviewBooking = async (bookingId, userId) => {
  try {
    // Check if booking is completed
    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .select('status, customer_id, vendor_id')
      .eq('id', bookingId)
      .single();

    if (bookingError) throw bookingError;

    if (booking.status !== 'completed') {
      return {
        canReview: false,
        reason: 'Booking must be completed before reviewing',
      };
    }

    if (booking.customer_id !== userId && booking.vendor_id !== userId) {
      return {
        canReview: false,
        reason: 'You are not part of this booking',
      };
    }

    // Check if already reviewed
    const { data: existingReview } = await supabase
      .from('reviews')
      .select('id')
      .eq('booking_id', bookingId)
      .eq('reviewer_id', userId)
      .single();

    if (existingReview) {
      return {
        canReview: false,
        reason: 'You have already reviewed this booking',
      };
    }

    return {
      canReview: true,
    };
  } catch (error) {
    console.error('Can review booking error:', error);
    return {
      canReview: false,
      reason: error.message,
    };
  }
};

export default {
  createReview,
  getReviewById,
  getUserReviews,
  getEquipmentReviews,
  getReviewsByReviewer,
  updateReview,
  deleteReview,
  respondToReview,
  flagReview,
  toggleReviewVisibility,
  getUserRatingStatistics,
  canReviewBooking,
};
