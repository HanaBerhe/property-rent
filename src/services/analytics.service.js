import { supabase } from '../api/supabase/client';

/**
 * Analytics Service
 * Handles commission calculations and reporting analytics
 */

// ============================================
// UC-31: COMMISSION CALCULATION
// ============================================

/**
 * Calculate platform commission for a booking
 * @param {number} totalAmount - Total booking amount
 * @param {number} commissionRate - Commission rate (default 5%)
 * @returns {Object} Commission breakdown
 */
export const calculateCommission = (totalAmount, commissionRate = 0.05) => {
  const amount = parseFloat(totalAmount);
  const commission = amount * commissionRate;
  const vendorAmount = amount - commission;

  return {
    totalAmount: amount,
    commissionRate: commissionRate * 100, // Convert to percentage
    commissionAmount: commission,
    vendorAmount,
    breakdown: {
      subtotal: amount,
      platformFee: commission,
      vendorReceives: vendorAmount,
    },
  };
};

/**
 * Calculate commission for multiple bookings
 */
export const calculateBulkCommission = (bookings, commissionRate = 0.05) => {
  const calculations = bookings.map(booking => ({
    bookingId: booking.id,
    ...calculateCommission(booking.total_amount, commissionRate),
  }));

  const totalCommission = calculations.reduce((sum, calc) => sum + calc.commissionAmount, 0);
  const totalVendorAmount = calculations.reduce((sum, calc) => sum + calc.vendorAmount, 0);
  const totalAmount = calculations.reduce((sum, calc) => sum + calc.totalAmount, 0);

  return {
    calculations,
    summary: {
      totalBookings: bookings.length,
      totalAmount,
      totalCommission,
      totalVendorAmount,
      averageCommission: totalCommission / bookings.length,
    },
  };
};

/**
 * Get commission report for a date range
 */
export const getCommissionReport = async (startDate, endDate) => {
  try {
    const { data: bookings, error } = await supabase
      .from('bookings')
      .select('id, total_amount, created_at, status, vendor_id, customer_id')
      .gte('created_at', startDate)
      .lte('created_at', endDate)
      .eq('status', 'completed');

    if (error) throw error;

    const commissionData = calculateBulkCommission(bookings);

    return {
      success: true,
      report: {
        period: { startDate, endDate },
        ...commissionData,
      },
    };
  } catch (error) {
    console.error('Get commission report error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// UC-32: REPORTING & ANALYTICS
// ============================================

/**
 * Get revenue analytics
 */
export const getRevenueAnalytics = async (startDate, endDate) => {
  try {
    const { data: bookings, error } = await supabase
      .from('bookings')
      .select('id, total_amount, created_at, status, start_date, end_date')
      .gte('created_at', startDate)
      .lte('created_at', endDate);

    if (error) throw error;

    const completed = bookings.filter(b => b.status === 'completed');
    const active = bookings.filter(b => b.status === 'active');
    const pending = bookings.filter(b => b.status === 'pending');

    const totalRevenue = completed.reduce((sum, b) => sum + parseFloat(b.total_amount || 0), 0);
    const platformCommission = totalRevenue * 0.05;
    const vendorRevenue = totalRevenue - platformCommission;

    // Group by month
    const revenueByMonth = {};
    completed.forEach(booking => {
      const month = new Date(booking.created_at).toISOString().slice(0, 7); // YYYY-MM
      if (!revenueByMonth[month]) {
        revenueByMonth[month] = 0;
      }
      revenueByMonth[month] += parseFloat(booking.total_amount || 0);
    });

    return {
      success: true,
      analytics: {
        period: { startDate, endDate },
        summary: {
          totalBookings: bookings.length,
          completedBookings: completed.length,
          activeBookings: active.length,
          pendingBookings: pending.length,
          totalRevenue,
          platformCommission,
          vendorRevenue,
          averageBookingValue: completed.length > 0 ? totalRevenue / completed.length : 0,
        },
        revenueByMonth,
      },
    };
  } catch (error) {
    console.error('Get revenue analytics error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get active rentals analytics
 */
export const getActiveRentalsAnalytics = async () => {
  try {
    const { data: activeBookings, error } = await supabase
      .from('bookings')
      .select(`
        id,
        start_date,
        end_date,
        total_amount,
        equipment:equipment(id, title, category),
        customer:profiles!bookings_customer_id_fkey(id, full_name),
        vendor:profiles!bookings_vendor_id_fkey(id, full_name, business_name)
      `)
      .eq('status', 'active');

    if (error) throw error;

    // Group by category
    const byCategory = {};
    activeBookings.forEach(booking => {
      const category = booking.equipment?.category || 'other';
      if (!byCategory[category]) {
        byCategory[category] = {
          count: 0,
          totalRevenue: 0,
        };
      }
      byCategory[category].count++;
      byCategory[category].totalRevenue += parseFloat(booking.total_amount || 0);
    });

    // Calculate average rental duration
    const totalDuration = activeBookings.reduce((sum, booking) => {
      const start = new Date(booking.start_date);
      const end = new Date(booking.end_date);
      const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
      return sum + days;
    }, 0);

    const averageDuration = activeBookings.length > 0 ? totalDuration / activeBookings.length : 0;

    return {
      success: true,
      analytics: {
        totalActive: activeBookings.length,
        byCategory,
        averageDuration,
        totalRevenue: activeBookings.reduce((sum, b) => sum + parseFloat(b.total_amount || 0), 0),
        bookings: activeBookings,
      },
    };
  } catch (error) {
    console.error('Get active rentals analytics error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get vendor performance analytics
 */
export const getVendorPerformanceAnalytics = async (startDate, endDate) => {
  try {
    const { data: bookings, error } = await supabase
      .from('bookings')
      .select(`
        id,
        total_amount,
        status,
        created_at,
        vendor_id,
        vendor:profiles!bookings_vendor_id_fkey(id, full_name, business_name)
      `)
      .gte('created_at', startDate)
      .lte('created_at', endDate);

    if (error) throw error;

    // Group by vendor
    const vendorStats = {};
    bookings.forEach(booking => {
      const vendorId = booking.vendor_id;
      if (!vendorStats[vendorId]) {
        vendorStats[vendorId] = {
          vendorId,
          vendorName: booking.vendor?.business_name || booking.vendor?.full_name || 'Unknown',
          totalBookings: 0,
          completedBookings: 0,
          activeBookings: 0,
          cancelledBookings: 0,
          totalRevenue: 0,
          averageBookingValue: 0,
        };
      }

      vendorStats[vendorId].totalBookings++;
      
      if (booking.status === 'completed') {
        vendorStats[vendorId].completedBookings++;
        vendorStats[vendorId].totalRevenue += parseFloat(booking.total_amount || 0);
      } else if (booking.status === 'active') {
        vendorStats[vendorId].activeBookings++;
      } else if (booking.status === 'cancelled') {
        vendorStats[vendorId].cancelledBookings++;
      }
    });

    // Calculate averages and sort by revenue
    const vendorPerformance = Object.values(vendorStats).map(vendor => ({
      ...vendor,
      averageBookingValue: vendor.completedBookings > 0 
        ? vendor.totalRevenue / vendor.completedBookings 
        : 0,
      completionRate: vendor.totalBookings > 0 
        ? (vendor.completedBookings / vendor.totalBookings) * 100 
        : 0,
    })).sort((a, b) => b.totalRevenue - a.totalRevenue);

    return {
      success: true,
      analytics: {
        period: { startDate, endDate },
        totalVendors: vendorPerformance.length,
        topPerformers: vendorPerformance.slice(0, 10),
        allVendors: vendorPerformance,
      },
    };
  } catch (error) {
    console.error('Get vendor performance analytics error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get corporate usage analytics
 */
export const getCorporateUsageAnalytics = async (startDate, endDate) => {
  try {
    // Get corporate accounts
    const { data: corporateAccounts, error: accountsError } = await supabase
      .from('corporate_accounts')
      .select('id, profile_id, company_name, credit_limit, current_balance');

    if (accountsError) throw accountsError;

    // Get bookings for corporate clients
    const corporateProfileIds = corporateAccounts.map(acc => acc.profile_id);
    
    const { data: bookings, error: bookingsError } = await supabase
      .from('bookings')
      .select('id, customer_id, total_amount, status, created_at')
      .in('customer_id', corporateProfileIds)
      .gte('created_at', startDate)
      .lte('created_at', endDate);

    if (bookingsError) throw bookingsError;

    // Group by corporate account
    const corporateStats = corporateAccounts.map(account => {
      const accountBookings = bookings.filter(b => b.customer_id === account.profile_id);
      const completedBookings = accountBookings.filter(b => b.status === 'completed');
      const totalSpent = completedBookings.reduce((sum, b) => sum + parseFloat(b.total_amount || 0), 0);

      return {
        accountId: account.id,
        companyName: account.company_name,
        creditLimit: parseFloat(account.credit_limit),
        currentBalance: parseFloat(account.current_balance),
        availableCredit: parseFloat(account.credit_limit) - parseFloat(account.current_balance),
        totalBookings: accountBookings.length,
        completedBookings: completedBookings.length,
        totalSpent,
        creditUtilization: (parseFloat(account.current_balance) / parseFloat(account.credit_limit)) * 100,
      };
    });

    const totalCorporateRevenue = corporateStats.reduce((sum, stat) => sum + stat.totalSpent, 0);
    const totalCorporateBookings = corporateStats.reduce((sum, stat) => sum + stat.totalBookings, 0);

    return {
      success: true,
      analytics: {
        period: { startDate, endDate },
        summary: {
          totalCorporateAccounts: corporateAccounts.length,
          totalCorporateBookings,
          totalCorporateRevenue,
          averageBookingValue: totalCorporateBookings > 0 ? totalCorporateRevenue / totalCorporateBookings : 0,
        },
        accounts: corporateStats.sort((a, b) => b.totalSpent - a.totalSpent),
      },
    };
  } catch (error) {
    console.error('Get corporate usage analytics error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get comprehensive analytics dashboard
 */
export const getComprehensiveAnalytics = async (startDate, endDate) => {
  try {
    const [revenue, activeRentals, vendorPerformance, corporateUsage, commission] = await Promise.all([
      getRevenueAnalytics(startDate, endDate),
      getActiveRentalsAnalytics(),
      getVendorPerformanceAnalytics(startDate, endDate),
      getCorporateUsageAnalytics(startDate, endDate),
      getCommissionReport(startDate, endDate),
    ]);

    return {
      success: true,
      analytics: {
        period: { startDate, endDate },
        revenue: revenue.success ? revenue.analytics : null,
        activeRentals: activeRentals.success ? activeRentals.analytics : null,
        vendorPerformance: vendorPerformance.success ? vendorPerformance.analytics : null,
        corporateUsage: corporateUsage.success ? corporateUsage.analytics : null,
        commission: commission.success ? commission.report : null,
      },
    };
  } catch (error) {
    console.error('Get comprehensive analytics error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

export default {
  calculateCommission,
  calculateBulkCommission,
  getCommissionReport,
  getRevenueAnalytics,
  getActiveRentalsAnalytics,
  getVendorPerformanceAnalytics,
  getCorporateUsageAnalytics,
  getComprehensiveAnalytics,
};
