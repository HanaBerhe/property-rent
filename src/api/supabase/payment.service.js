import { supabase } from './client';

/**
 * Payment Management Service
 * Handles payment processing, verification, and tracking
 */

// ============================================
// PAYMENT CRUD
// ============================================

/**
 * Create a payment record
 */
export const createPayment = async (paymentData) => {
  try {
    const {
      bookingId,
      payerId,
      receiverId,
      amount,
      paymentMethod,
      transactionId = null,
      referenceNumber = null,
      notes = '',
    } = paymentData;

    const { data, error } = await supabase
      .from('payments')
      .insert([
        {
          booking_id: bookingId,
          payer_id: payerId,
          receiver_id: receiverId,
          amount,
          payment_method: paymentMethod,
          transaction_id: transactionId,
          reference_number: referenceNumber,
          notes,
          status: 'pending',
        },
      ])
      .select(`
        *,
        booking:bookings(id, equipment_id, start_date, end_date),
        payer:profiles!payments_payer_id_fkey(full_name, phone),
        receiver:profiles!payments_receiver_id_fkey(full_name, business_name, phone)
      `)
      .single();

    if (error) throw error;

    // Notify receiver
    await createNotification({
      userId: receiverId,
      title: 'Payment Received',
      message: `Payment of ${amount} ETB received`,
      type: 'payment',
      relatedPaymentId: data.id,
    });

    return {
      success: true,
      payment: data,
      message: 'Payment recorded successfully',
    };
  } catch (error) {
    console.error('Create payment error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get payment by ID
 */
export const getPaymentById = async (paymentId) => {
  try {
    const { data, error } = await supabase
      .from('payments')
      .select(`
        *,
        booking:bookings(*),
        payer:profiles!payments_payer_id_fkey(full_name, phone, avatar_url),
        receiver:profiles!payments_receiver_id_fkey(full_name, business_name, phone, avatar_url)
      `)
      .eq('id', paymentId)
      .single();

    if (error) throw error;

    return {
      success: true,
      payment: data,
    };
  } catch (error) {
    console.error('Get payment error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get payments for a booking
 */
export const getBookingPayments = async (bookingId) => {
  try {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('booking_id', bookingId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return {
      success: true,
      payments: data,
    };
  } catch (error) {
    console.error('Get booking payments error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get user's payments (sent or received)
 */
export const getUserPayments = async (userId, type = 'all') => {
  try {
    let query = supabase
      .from('payments')
      .select(`
        *,
        booking:bookings(id, equipment_id, start_date, end_date),
        payer:profiles!payments_payer_id_fkey(full_name, phone),
        receiver:profiles!payments_receiver_id_fkey(full_name, business_name, phone)
      `)
      .order('created_at', { ascending: false });

    if (type === 'sent') {
      query = query.eq('payer_id', userId);
    } else if (type === 'received') {
      query = query.eq('receiver_id', userId);
    } else {
      query = query.or(`payer_id.eq.${userId},receiver_id.eq.${userId}`);
    }

    const { data, error } = await query;

    if (error) throw error;

    return {
      success: true,
      payments: data,
    };
  } catch (error) {
    console.error('Get user payments error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// PAYMENT STATUS MANAGEMENT
// ============================================

/**
 * Mark payment as completed
 */
export const completePayment = async (paymentId, transactionId = null) => {
  try {
    const { data, error } = await supabase
      .from('payments')
      .update({
        status: 'completed',
        paid_at: new Date().toISOString(),
        transaction_id: transactionId,
      })
      .eq('id', paymentId)
      .select(`
        *,
        payer:profiles!payments_payer_id_fkey(id),
        receiver:profiles!payments_receiver_id_fkey(id)
      `)
      .single();

    if (error) throw error;

    // Notify both parties
    await createNotification({
      userId: data.payer.id,
      title: 'Payment Confirmed',
      message: `Your payment of ${data.amount} ETB has been confirmed`,
      type: 'payment',
      relatedPaymentId: paymentId,
    });

    await createNotification({
      userId: data.receiver.id,
      title: 'Payment Received',
      message: `Payment of ${data.amount} ETB has been confirmed`,
      type: 'payment',
      relatedPaymentId: paymentId,
    });

    return {
      success: true,
      payment: data,
      message: 'Payment completed successfully',
    };
  } catch (error) {
    console.error('Complete payment error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Mark payment as failed
 */
export const failPayment = async (paymentId, reason = '') => {
  try {
    const { data, error } = await supabase
      .from('payments')
      .update({
        status: 'failed',
        admin_notes: reason,
      })
      .eq('id', paymentId)
      .select(`
        *,
        payer:profiles!payments_payer_id_fkey(id)
      `)
      .single();

    if (error) throw error;

    // Notify payer
    await createNotification({
      userId: data.payer.id,
      title: 'Payment Failed',
      message: `Payment of ${data.amount} ETB failed. ${reason}`,
      type: 'payment',
      relatedPaymentId: paymentId,
    });

    return {
      success: true,
      payment: data,
      message: 'Payment marked as failed',
    };
  } catch (error) {
    console.error('Fail payment error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Verify payment (Admin)
 */
export const verifyPayment = async (paymentId, verifiedBy, notes = '') => {
  try {
    const { data, error } = await supabase
      .from('payments')
      .update({
        status: 'completed',
        verified_at: new Date().toISOString(),
        verified_by: verifiedBy,
        admin_notes: notes,
      })
      .eq('id', paymentId)
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      payment: data,
      message: 'Payment verified successfully',
    };
  } catch (error) {
    console.error('Verify payment error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// PAYMENT PROOF UPLOAD
// ============================================

/**
 * Upload payment proof
 */
export const uploadPaymentProof = async (paymentId, userId, imageUri, imageName) => {
  try {
    // Convert image URI to blob
    const response = await fetch(imageUri);
    const blob = await response.blob();

    const filePath = `${userId}/${paymentId}/${imageName}`;

    const { data, error } = await supabase.storage
      .from('payment-proofs')
      .upload(filePath, blob, {
        contentType: 'image/jpeg',
        upsert: true,
      });

    if (error) throw error;

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('payment-proofs')
      .getPublicUrl(filePath);

    // Update payment record
    await supabase
      .from('payments')
      .update({ payment_proof_url: urlData.publicUrl })
      .eq('id', paymentId);

    return {
      success: true,
      url: urlData.publicUrl,
      path: filePath,
    };
  } catch (error) {
    console.error('Upload payment proof error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// CHAPA INTEGRATION (Ethiopian Payment Gateway)
// ============================================

/**
 * Initialize Chapa payment
 */
export const initializeChapaPayment = async (paymentData) => {
  try {
    const {
      amount,
      email,
      firstName,
      lastName,
      phone,
      txRef,
      callbackUrl,
      returnUrl,
    } = paymentData;

    // Call Chapa API
    const response = await fetch('https://api.chapa.co/v1/transaction/initialize', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.EXPO_PUBLIC_CHAPA_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount,
        currency: 'ETB',
        email,
        first_name: firstName,
        last_name: lastName,
        phone_number: phone,
        tx_ref: txRef,
        callback_url: callbackUrl,
        return_url: returnUrl,
        customization: {
          title: 'Ethioz Rental Payment',
          description: 'Equipment rental payment',
        },
      }),
    });

    const data = await response.json();

    if (data.status === 'success') {
      return {
        success: true,
        checkoutUrl: data.data.checkout_url,
        txRef: txRef,
      };
    } else {
      throw new Error(data.message || 'Chapa initialization failed');
    }
  } catch (error) {
    console.error('Chapa initialization error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Verify Chapa payment
 */
export const verifyChapaPayment = async (txRef) => {
  try {
    const response = await fetch(`https://api.chapa.co/v1/transaction/verify/${txRef}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${process.env.EXPO_PUBLIC_CHAPA_SECRET_KEY}`,
      },
    });

    const data = await response.json();

    if (data.status === 'success') {
      return {
        success: true,
        data: data.data,
      };
    } else {
      throw new Error(data.message || 'Chapa verification failed');
    }
  } catch (error) {
    console.error('Chapa verification error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// PAYMENT STATISTICS
// ============================================

/**
 * Get payment statistics for a user
 */
export const getPaymentStatistics = async (userId, role) => {
  try {
    let query;
    
    if (role === 'vendor') {
      query = supabase
        .from('payments')
        .select('amount, status, created_at')
        .eq('receiver_id', userId);
    } else {
      query = supabase
        .from('payments')
        .select('amount, status, created_at')
        .eq('payer_id', userId);
    }

    const { data, error } = await query;

    if (error) throw error;

    const stats = {
      total: data.length,
      completed: data.filter(p => p.status === 'completed').length,
      pending: data.filter(p => p.status === 'pending').length,
      failed: data.filter(p => p.status === 'failed').length,
      totalAmount: data
        .filter(p => p.status === 'completed')
        .reduce((sum, p) => sum + parseFloat(p.amount), 0),
    };

    return {
      success: true,
      statistics: stats,
    };
  } catch (error) {
    console.error('Get payment statistics error:', error);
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
 * Generate unique transaction reference
 */
export const generateTxRef = () => {
  return `ETHIOZ-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export default {
  createPayment,
  getPaymentById,
  getBookingPayments,
  getUserPayments,
  completePayment,
  failPayment,
  verifyPayment,
  uploadPaymentProof,
  initializeChapaPayment,
  verifyChapaPayment,
  getPaymentStatistics,
  generateTxRef,
};
