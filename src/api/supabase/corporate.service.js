import { supabase } from './client';

/**
 * Corporate Account Service
 * Handles B2B corporate client accounts and bulk rentals
 */

// ============================================
// CORPORATE ACCOUNT MANAGEMENT
// ============================================

/**
 * Create corporate account
 */
export const createCorporateAccount = async (accountData) => {
  try {
    const {
      profileId,
      companyName,
      companyTin,
      companyAddress,
      companyPhone,
      companyEmail,
      creditLimit = 0,
      billingCycle = 'monthly',
      paymentTerms = 30,
    } = accountData;

    const { data, error } = await supabase
      .from('corporate_accounts')
      .insert([
        {
          profile_id: profileId,
          company_name: companyName,
          company_tin: companyTin,
          company_address: companyAddress,
          company_phone: companyPhone,
          company_email: companyEmail,
          credit_limit: creditLimit,
          billing_cycle: billingCycle,
          payment_terms: paymentTerms,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      account: data,
      message: 'Corporate account created successfully',
    };
  } catch (error) {
    console.error('Create corporate account error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get corporate account by profile ID
 */
export const getCorporateAccount = async (profileId) => {
  try {
    const { data, error } = await supabase
      .from('corporate_accounts')
      .select(`
        *,
        profile:profiles(
          full_name,
          email,
          phone,
          city,
          region
        )
      `)
      .eq('profile_id', profileId)
      .single();

    if (error) throw error;

    return {
      success: true,
      account: data,
    };
  } catch (error) {
    console.error('Get corporate account error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Update corporate account
 */
export const updateCorporateAccount = async (accountId, updates) => {
  try {
    const { data, error } = await supabase
      .from('corporate_accounts')
      .update(updates)
      .eq('id', accountId)
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      account: data,
      message: 'Corporate account updated successfully',
    };
  } catch (error) {
    console.error('Update corporate account error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get all corporate accounts (Admin only)
 */
export const getAllCorporateAccounts = async (filters = {}) => {
  try {
    let query = supabase
      .from('corporate_accounts')
      .select(`
        *,
        profile:profiles(
          full_name,
          email,
          phone,
          city
        )
      `)
      .order('created_at', { ascending: false });

    if (filters.isActive !== undefined) {
      query = query.eq('is_active', filters.isActive);
    }

    const { data, error } = await query;

    if (error) throw error;

    return {
      success: true,
      accounts: data,
    };
  } catch (error) {
    console.error('Get all corporate accounts error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// CREDIT MANAGEMENT
// ============================================

/**
 * Update credit limit (Admin only)
 */
export const updateCreditLimit = async (accountId, newLimit) => {
  try {
    const { data, error } = await supabase
      .from('corporate_accounts')
      .update({ credit_limit: newLimit })
      .eq('id', accountId)
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      account: data,
      message: 'Credit limit updated successfully',
    };
  } catch (error) {
    console.error('Update credit limit error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Update current balance
 */
export const updateBalance = async (accountId, amount, operation = 'add') => {
  try {
    // Get current balance
    const { data: account, error: fetchError } = await supabase
      .from('corporate_accounts')
      .select('current_balance')
      .eq('id', accountId)
      .single();

    if (fetchError) throw fetchError;

    const currentBalance = parseFloat(account.current_balance) || 0;
    const newBalance = operation === 'add' 
      ? currentBalance + amount 
      : currentBalance - amount;

    const { data, error } = await supabase
      .from('corporate_accounts')
      .update({ current_balance: newBalance })
      .eq('id', accountId)
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      account: data,
      previousBalance: currentBalance,
      newBalance,
    };
  } catch (error) {
    console.error('Update balance error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Check credit availability
 */
export const checkCreditAvailability = async (accountId, requestedAmount) => {
  try {
    const { data, error } = await supabase
      .from('corporate_accounts')
      .select('credit_limit, current_balance')
      .eq('id', accountId)
      .single();

    if (error) throw error;

    const availableCredit = parseFloat(data.credit_limit) - parseFloat(data.current_balance);
    const isAvailable = availableCredit >= requestedAmount;

    return {
      success: true,
      isAvailable,
      availableCredit,
      requestedAmount,
      currentBalance: parseFloat(data.current_balance),
      creditLimit: parseFloat(data.credit_limit),
    };
  } catch (error) {
    console.error('Check credit availability error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// BULK RENTAL MANAGEMENT
// ============================================

/**
 * Create bulk rental request
 * Creates multiple bookings at once for corporate clients
 */
export const createBulkRental = async (bulkData) => {
  try {
    const { profileId, rentals, notes = '' } = bulkData;

    // Get corporate account
    const accountResult = await getCorporateAccount(profileId);
    if (!accountResult.success) {
      throw new Error('Corporate account not found');
    }

    // Calculate total amount
    const totalAmount = rentals.reduce((sum, rental) => {
      return sum + (rental.totalAmount || 0);
    }, 0);

    // Check credit availability
    const creditCheck = await checkCreditAvailability(
      accountResult.account.id,
      totalAmount
    );

    if (!creditCheck.isAvailable) {
      return {
        success: false,
        error: 'Insufficient credit limit',
        availableCredit: creditCheck.availableCredit,
        requestedAmount: totalAmount,
      };
    }

    // Create all bookings
    const bookingPromises = rentals.map(rental => {
      return supabase.from('bookings').insert([
        {
          customer_id: profileId,
          vendor_id: rental.vendorId,
          equipment_id: rental.equipmentId,
          start_date: rental.startDate,
          end_date: rental.endDate,
          price_per_day: rental.pricePerDay,
          total_days: rental.totalDays,
          subtotal: rental.subtotal,
          driver_cost: rental.driverCost || 0,
          security_deposit: rental.securityDeposit || 0,
          total_amount: rental.totalAmount,
          with_driver: rental.withDriver || false,
          customer_notes: notes,
          status: 'pending',
        },
      ]).select();
    });

    const results = await Promise.all(bookingPromises);

    // Check for errors
    const errors = results.filter(r => r.error);
    if (errors.length > 0) {
      throw new Error('Some bookings failed to create');
    }

    // Update corporate balance
    await updateBalance(accountResult.account.id, totalAmount, 'add');

    // Notify vendors
    const vendorIds = [...new Set(rentals.map(r => r.vendorId))];
    for (const vendorId of vendorIds) {
      await createNotification({
        userId: vendorId,
        title: 'Bulk Rental Request',
        message: `You have received a bulk rental request from a corporate client`,
        type: 'booking',
      });
    }

    return {
      success: true,
      bookings: results.map(r => r.data[0]),
      totalAmount,
      message: `${rentals.length} rental requests created successfully`,
    };
  } catch (error) {
    console.error('Create bulk rental error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get corporate bookings
 */
export const getCorporateBookings = async (profileId, filters = {}) => {
  try {
    let query = supabase
      .from('bookings')
      .select(`
        *,
        equipment(id, title, category, images),
        vendor:profiles!bookings_vendor_id_fkey(full_name, business_name, phone)
      `)
      .eq('customer_id', profileId)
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
    console.error('Get corporate bookings error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// BILLING & INVOICING
// ============================================

/**
 * Generate monthly invoice
 */
export const generateMonthlyInvoice = async (accountId, month, year) => {
  try {
    // Get corporate account
    const { data: account, error: accountError } = await supabase
      .from('corporate_accounts')
      .select(`
        *,
        profile:profiles(full_name, email, company_name)
      `)
      .eq('id', accountId)
      .single();

    if (accountError) throw accountError;

    // Get bookings for the month
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate = new Date(year, month, 0).toISOString().split('T')[0];

    const { data: bookings, error: bookingsError } = await supabase
      .from('bookings')
      .select(`
        *,
        equipment(title, category),
        payments(*)
      `)
      .eq('customer_id', account.profile_id)
      .gte('start_date', startDate)
      .lte('end_date', endDate);

    if (bookingsError) throw bookingsError;

    // Calculate totals
    const totalBookings = bookings.length;
    const totalAmount = bookings.reduce((sum, b) => sum + parseFloat(b.total_amount), 0);
    const paidAmount = bookings.reduce((sum, b) => {
      const paid = b.payments
        .filter(p => p.status === 'completed')
        .reduce((pSum, p) => pSum + parseFloat(p.amount), 0);
      return sum + paid;
    }, 0);
    const outstandingAmount = totalAmount - paidAmount;

    const invoice = {
      accountId,
      companyName: account.profile.company_name || account.profile.full_name,
      month,
      year,
      period: `${year}-${String(month).padStart(2, '0')}`,
      totalBookings,
      totalAmount,
      paidAmount,
      outstandingAmount,
      bookings: bookings.map(b => ({
        id: b.id,
        equipment: b.equipment.title,
        startDate: b.start_date,
        endDate: b.end_date,
        amount: b.total_amount,
        status: b.status,
      })),
      generatedAt: new Date().toISOString(),
    };

    return {
      success: true,
      invoice,
    };
  } catch (error) {
    console.error('Generate invoice error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get billing summary
 */
export const getBillingSummary = async (accountId) => {
  try {
    const { data: account, error: accountError } = await supabase
      .from('corporate_accounts')
      .select('*')
      .eq('id', accountId)
      .single();

    if (accountError) throw accountError;

    // Get all bookings
    const { data: bookings, error: bookingsError } = await supabase
      .from('bookings')
      .select(`
        *,
        payments(*)
      `)
      .eq('customer_id', account.profile_id);

    if (bookingsError) throw bookingsError;

    const totalSpent = bookings.reduce((sum, b) => sum + parseFloat(b.total_amount), 0);
    const totalPaid = bookings.reduce((sum, b) => {
      const paid = b.payments
        .filter(p => p.status === 'completed')
        .reduce((pSum, p) => pSum + parseFloat(p.amount), 0);
      return sum + paid;
    }, 0);

    const summary = {
      creditLimit: parseFloat(account.credit_limit),
      currentBalance: parseFloat(account.current_balance),
      availableCredit: parseFloat(account.credit_limit) - parseFloat(account.current_balance),
      totalBookings: bookings.length,
      activeBookings: bookings.filter(b => b.status === 'active').length,
      totalSpent,
      totalPaid,
      outstandingAmount: totalSpent - totalPaid,
      billingCycle: account.billing_cycle,
      paymentTerms: account.payment_terms,
    };

    return {
      success: true,
      summary,
    };
  } catch (error) {
    console.error('Get billing summary error:', error);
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
 * Activate/Deactivate corporate account (Admin only)
 */
export const toggleCorporateAccountStatus = async (accountId, isActive) => {
  try {
    const { data, error } = await supabase
      .from('corporate_accounts')
      .update({ is_active: isActive })
      .eq('id', accountId)
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      account: data,
      message: `Account ${isActive ? 'activated' : 'deactivated'} successfully`,
    };
  } catch (error) {
    console.error('Toggle account status error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

export default {
  createCorporateAccount,
  getCorporateAccount,
  updateCorporateAccount,
  getAllCorporateAccounts,
  updateCreditLimit,
  updateBalance,
  checkCreditAvailability,
  createBulkRental,
  getCorporateBookings,
  generateMonthlyInvoice,
  getBillingSummary,
  toggleCorporateAccountStatus,
};
