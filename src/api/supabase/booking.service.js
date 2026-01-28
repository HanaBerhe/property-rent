import { supabase } from './client';

/**
 * Booking/Rental Management Service
 * Handles rental requests, approvals, and booking lifecycle
 */

// ============================================
// BOOKING CRUD
// ============================================

/**
 * Create a rental request
 */
export const createBooking = async (bookingData) => {
  try {
    const {
      customerId,
      vendorId,
      equipmentId,
      startDate,
      endDate,
      pricePerDay,
      totalDays,
      withDriver,
      driverCost = 0,
      securityDeposit = 0,
      customerNotes = '',
    } = bookingData;

    // Calculate totals
    const subtotal = pricePerDay * totalDays;
    const totalAmount = subtotal + driverCost + securityDeposit;

    const { data, error } = await supabase
      .from('bookings')
      .insert([
        {
          customer_id: customerId,
          vendor_id: vendorId,
          equipment_id: equipmentId,
          start_date: startDate,
          end_date: endDate,
          price_per_day: pricePerDay,
          total_days: totalDays,
          subtotal,
          driver_cost: driverCost,
          security_deposit: securityDeposit,
          total_amount: totalAmount,
          with_driver: withDriver,
          customer_notes: customerNotes,
          status: 'pending',
        },
      ])
      .select(`
        *,
        equipment(*),
        vendor:profiles!bookings_vendor_id_fkey(full_name, business_name, phone)
      `)
      .single();

    if (error) throw error;

    // Create notification for vendor
    await createNotification({
      userId: vendorId,
      title: 'New Rental Request',
      message: `You have a new rental request for ${data.equipment.title}`,
      type: 'booking',
      relatedBookingId: data.id,
    });

    return {
      success: true,
      booking: data,
      message: 'Rental request sent successfully',
    };
  } catch (error) {
    console.error('Create booking error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get booking by ID
 */
export const getBookingById = async (bookingId) => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        equipment(*),
        customer:profiles!bookings_customer_id_fkey(id, full_name, phone, avatar_url),
        vendor:profiles!bookings_vendor_id_fkey(id, full_name, business_name, phone, avatar_url),
        payments(*)
      `)
      .eq('id', bookingId)
      .single();

    if (error) throw error;

    return {
      success: true,
      booking: data,
    };
  } catch (error) {
    console.error('Get booking error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get customer's bookings
 */
export const getCustomerBookings = async (customerId, status = null) => {
  try {
    let query = supabase
      .from('bookings')
      .select(`
        *,
        equipment(id, title, category, images),
        vendor:profiles!bookings_vendor_id_fkey(full_name, business_name, phone)
      `)
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query;

    if (error) throw error;

    return {
      success: true,
      bookings: data,
    };
  } catch (error) {
    console.error('Get customer bookings error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get vendor's bookings
 */
export const getVendorBookings = async (vendorId, status = null) => {
  try {
    let query = supabase
      .from('bookings')
      .select(`
        *,
        equipment(id, title, category, images),
        customer:profiles!bookings_customer_id_fkey(full_name, phone, avatar_url)
      `)
      .eq('vendor_id', vendorId)
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query;

    if (error) throw error;

    return {
      success: true,
      bookings: data,
    };
  } catch (error) {
    console.error('Get vendor bookings error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get all bookings (Admin only)
 */
export const getAllBookings = async (filters = {}) => {
  try {
    let query = supabase
      .from('bookings')
      .select(`
        *,
        equipment(title, category),
        customer:profiles!bookings_customer_id_fkey(full_name, phone),
        vendor:profiles!bookings_vendor_id_fkey(full_name, business_name, phone)
      `)
      .order('created_at', { ascending: false });

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    if (filters.startDate) {
      query = query.gte('start_date', filters.startDate);
    }

    if (filters.endDate) {
      query = query.lte('end_date', filters.endDate);
    }

    const { data, error } = await query;

    if (error) throw error;

    return {
      success: true,
      bookings: data,
    };
  } catch (error) {
    console.error('Get all bookings error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// BOOKING STATUS MANAGEMENT
// ============================================

/**
 * Approve booking (Vendor)
 */
export const approveBooking = async (bookingId, vendorNotes = '') => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .update({
        status: 'approved',
        approved_at: new Date().toISOString(),
        vendor_notes: vendorNotes,
      })
      .eq('id', bookingId)
      .select(`
        *,
        customer:profiles!bookings_customer_id_fkey(id),
        equipment(title)
      `)
      .single();

    if (error) throw error;

    // Notify customer
    await createNotification({
      userId: data.customer.id,
      title: 'Booking Approved',
      message: `Your rental request for ${data.equipment.title} has been approved`,
      type: 'booking',
      relatedBookingId: bookingId,
    });

    return {
      success: true,
      booking: data,
      message: 'Booking approved successfully',
    };
  } catch (error) {
    console.error('Approve booking error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Reject booking (Vendor)
 */
export const rejectBooking = async (bookingId, vendorNotes = '') => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .update({
        status: 'rejected',
        rejected_at: new Date().toISOString(),
        vendor_notes: vendorNotes,
      })
      .eq('id', bookingId)
      .select(`
        *,
        customer:profiles!bookings_customer_id_fkey(id),
        equipment(title)
      `)
      .single();

    if (error) throw error;

    // Notify customer
    await createNotification({
      userId: data.customer.id,
      title: 'Booking Rejected',
      message: `Your rental request for ${data.equipment.title} was not approved`,
      type: 'booking',
      relatedBookingId: bookingId,
    });

    return {
      success: true,
      booking: data,
      message: 'Booking rejected',
    };
  } catch (error) {
    console.error('Reject booking error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Start booking (mark as active)
 */
export const startBooking = async (bookingId) => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .update({
        status: 'active',
      })
      .eq('id', bookingId)
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      booking: data,
      message: 'Booking started',
    };
  } catch (error) {
    console.error('Start booking error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Complete booking
 */
export const completeBooking = async (bookingId) => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
      })
      .eq('id', bookingId)
      .select(`
        *,
        customer:profiles!bookings_customer_id_fkey(id),
        vendor:profiles!bookings_vendor_id_fkey(id),
        equipment(title)
      `)
      .single();

    if (error) throw error;

    // Notify both parties
    await createNotification({
      userId: data.customer.id,
      title: 'Booking Completed',
      message: `Your rental of ${data.equipment.title} is complete. Please leave a review!`,
      type: 'booking',
      relatedBookingId: bookingId,
    });

    await createNotification({
      userId: data.vendor.id,
      title: 'Booking Completed',
      message: `Rental of ${data.equipment.title} is complete`,
      type: 'booking',
      relatedBookingId: bookingId,
    });

    return {
      success: true,
      booking: data,
      message: 'Booking completed',
    };
  } catch (error) {
    console.error('Complete booking error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Cancel booking
 */
export const cancelBooking = async (bookingId, cancelledBy, cancellationReason = '') => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .update({
        status: 'cancelled',
        cancelled_at: new Date().toISOString(),
        cancelled_by: cancelledBy,
        cancellation_reason: cancellationReason,
      })
      .eq('id', bookingId)
      .select(`
        *,
        customer:profiles!bookings_customer_id_fkey(id),
        vendor:profiles!bookings_vendor_id_fkey(id)
      `)
      .single();

    if (error) throw error;

    // Notify the other party
    const notifyUserId = cancelledBy === data.customer.id ? data.vendor.id : data.customer.id;
    await createNotification({
      userId: notifyUserId,
      title: 'Booking Cancelled',
      message: `A booking has been cancelled. Reason: ${cancellationReason}`,
      type: 'booking',
      relatedBookingId: bookingId,
    });

    return {
      success: true,
      booking: data,
      message: 'Booking cancelled',
    };
  } catch (error) {
    console.error('Cancel booking error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// AVAILABILITY CHECK
// ============================================

/**
 * Check if equipment is available for given dates
 */
export const checkAvailability = async (equipmentId, startDate, endDate, excludeBookingId = null) => {
  try {
    let query = supabase
      .from('bookings')
      .select('id, start_date, end_date')
      .eq('equipment_id', equipmentId)
      .in('status', ['pending', 'approved', 'active'])
      .or(`start_date.lte.${endDate},end_date.gte.${startDate}`);

    if (excludeBookingId) {
      query = query.neq('id', excludeBookingId);
    }

    const { data, error } = await query;

    if (error) throw error;

    const isAvailable = data.length === 0;

    return {
      success: true,
      isAvailable,
      conflictingBookings: data,
    };
  } catch (error) {
    console.error('Check availability error:', error);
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
 * Calculate rental days
 */
export const calculateRentalDays = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays || 1; // Minimum 1 day
};

export default {
  createBooking,
  getBookingById,
  getCustomerBookings,
  getVendorBookings,
  getAllBookings,
  approveBooking,
  rejectBooking,
  startBooking,
  completeBooking,
  cancelBooking,
  checkAvailability,
  calculateRentalDays,
};
