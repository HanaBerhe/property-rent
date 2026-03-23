/**
 * Ethioz Rental Platform - API Integration Tests
 * Tests all backend services and API endpoints
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// ============================================
// CONFIGURATION
// ============================================

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('❌ ERROR: Missing Supabase credentials in .env file');
  console.error('Please set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Test data storage
const testData = {
  customer: null,
  vendor: null,
  equipment: null,
  booking: null,
  payment: null,
  review: null,
};

// Test results
const results = {
  passed: 0,
  failed: 0,
  tests: [],
};

// ============================================
// HELPER FUNCTIONS
// ============================================

function logTest(name, passed, message = '') {
  const status = passed ? '✅ PASS' : '❌ FAIL';
  console.log(`${status}: ${name}`);
  if (message) console.log(`   ${message}`);
  
  results.tests.push({ name, passed, message });
  if (passed) results.passed++;
  else results.failed++;
}

function logSection(title) {
  console.log('\n' + '='.repeat(60));
  console.log(`  ${title}`);
  console.log('='.repeat(60) + '\n');
}

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ============================================
// TEST SUITE
// ============================================

async function runTests() {
  console.log('\n🚀 Starting Ethioz Rental Platform API Tests\n');
  console.log(`📍 Supabase URL: ${SUPABASE_URL}`);
  console.log(`🔑 API Key: ${SUPABASE_ANON_KEY.substring(0, 20)}...`);
  
  try {
    // Test 1: Authentication
    await testAuthentication();
    
    // Test 2: Equipment Management
    await testEquipment();
    
    // Test 3: Booking Flow
    await testBookings();
    
    // Test 4: Payment Processing
    await testPayments();
    
    // Test 5: Reviews
    await testReviews();
    
    // Test 6: Notifications
    await testNotifications();
    
    // Test 7: Admin Functions
    await testAdmin();
    
    // Print summary
    printSummary();
    
  } catch (error) {
    console.error('\n❌ FATAL ERROR:', error.message);
    console.error(error);
    process.exit(1);
  }
}

// ============================================
// TEST 1: AUTHENTICATION
// ============================================

async function testAuthentication() {
  logSection('TEST 1: AUTHENTICATION');
  
  // 1.1: Register Customer
  try {
    const timestamp = Date.now();
    const { data, error } = await supabase.auth.signUp({
      email: `customer${timestamp}@test.com`,
      password: 'password123',
      options: {
        data: {
          full_name: 'Test Customer',
          role: 'customer',
        },
      },
    });
    
    if (error) throw error;
    
    testData.customer = {
      id: data.user.id,
      email: `customer${timestamp}@test.com`,
      password: 'password123',
    };
    
    logTest('Register Customer', true, `User ID: ${data.user.id}`);
  } catch (error) {
    logTest('Register Customer', false, error.message);
  }
  
  await delay(1000);
  
  // 1.2: Register Vendor
  try {
    const timestamp = Date.now();
    const { data, error } = await supabase.auth.signUp({
      email: `vendor${timestamp}@test.com`,
      password: 'password123',
      options: {
        data: {
          full_name: 'Test Vendor',
          role: 'vendor',
        },
      },
    });
    
    if (error) throw error;
    
    testData.vendor = {
      id: data.user.id,
      email: `vendor${timestamp}@test.com`,
      password: 'password123',
    };
    
    logTest('Register Vendor', true, `User ID: ${data.user.id}`);
  } catch (error) {
    logTest('Register Vendor', false, error.message);
  }
  
  await delay(1000);
  
  // 1.3: Login Customer
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: testData.customer.email,
      password: testData.customer.password,
    });
    
    if (error) throw error;
    
    testData.customer.session = data.session;
    logTest('Login Customer', true, 'Session created');
  } catch (error) {
    logTest('Login Customer', false, error.message);
  }
  
  // 1.4: Get Current User
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    
    if (error) throw error;
    
    logTest('Get Current User', !!user, user ? `User: ${user.email}` : 'No user');
  } catch (error) {
    logTest('Get Current User', false, error.message);
  }
  
  // 1.5: Check Profile Created
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', testData.customer.id)
      .single();
    
    if (error) throw error;
    
    logTest('Profile Auto-Created', !!data, data ? `Role: ${data.role}` : 'No profile');
  } catch (error) {
    logTest('Profile Auto-Created', false, error.message);
  }
}

// ============================================
// TEST 2: EQUIPMENT MANAGEMENT
// ============================================

async function testEquipment() {
  logSection('TEST 2: EQUIPMENT MANAGEMENT');
  
  // Login as vendor first
  await supabase.auth.signInWithPassword({
    email: testData.vendor.email,
    password: testData.vendor.password,
  });
  
  // 2.1: Create Equipment
  try {
    const { data, error } = await supabase
      .from('equipment')
      .insert([
        {
          vendor_id: testData.vendor.id,
          title: 'Toyota Land Cruiser 2020',
          description: 'Well maintained 4x4 vehicle for rent',
          category: 'car',
          subcategory: 'SUV',
          brand: 'Toyota',
          model: 'Land Cruiser',
          year: 2020,
          condition: 'excellent',
          price_per_day: 5000,
          price_per_week: 30000,
          price_per_month: 100000,
          security_deposit: 20000,
          with_driver: true,
          driver_cost_per_day: 500,
          city: 'Addis Ababa',
          region: 'Addis Ababa',
          address: 'Bole, near Edna Mall',
          latitude: 9.0320,
          longitude: 38.7469,
          images: ['https://example.com/image1.jpg'],
          is_available: true,
        },
      ])
      .select()
      .single();
    
    if (error) throw error;
    
    testData.equipment = data;
    logTest('Create Equipment', true, `Equipment ID: ${data.id}`);
  } catch (error) {
    logTest('Create Equipment', false, error.message);
  }
  
  // 2.2: Get All Equipment
  try {
    const { data, error } = await supabase
      .from('equipment')
      .select('*')
      .limit(10);
    
    if (error) throw error;
    
    logTest('Get All Equipment', data.length > 0, `Found ${data.length} equipment`);
  } catch (error) {
    logTest('Get All Equipment', false, error.message);
  }
  
  // 2.3: Get Equipment by ID
  try {
    const { data, error } = await supabase
      .from('equipment')
      .select('*, vendor:profiles!equipment_vendor_id_fkey(*)')
      .eq('id', testData.equipment.id)
      .single();
    
    if (error) throw error;
    
    logTest('Get Equipment by ID', !!data, `Title: ${data.title}`);
  } catch (error) {
    logTest('Get Equipment by ID', false, error.message);
  }
  
  // 2.4: Search by City
  try {
    const { data, error } = await supabase
      .from('equipment')
      .select('*')
      .eq('city', 'Addis Ababa')
      .eq('is_available', true);
    
    if (error) throw error;
    
    logTest('Search by City', data.length > 0, `Found ${data.length} in Addis Ababa`);
  } catch (error) {
    logTest('Search by City', false, error.message);
  }
  
  // 2.5: Filter by Price Range
  try {
    const { data, error } = await supabase
      .from('equipment')
      .select('*')
      .gte('price_per_day', 1000)
      .lte('price_per_day', 10000);
    
    if (error) throw error;
    
    logTest('Filter by Price Range', data.length > 0, `Found ${data.length} equipment`);
  } catch (error) {
    logTest('Filter by Price Range', false, error.message);
  }
  
  // 2.6: Update Equipment
  try {
    const { data, error } = await supabase
      .from('equipment')
      .update({ price_per_day: 5500 })
      .eq('id', testData.equipment.id)
      .select()
      .single();
    
    if (error) throw error;
    
    logTest('Update Equipment', data.price_per_day === 5500, `New price: ${data.price_per_day}`);
  } catch (error) {
    logTest('Update Equipment', false, error.message);
  }
}

// ============================================
// TEST 3: BOOKING FLOW
// ============================================

async function testBookings() {
  logSection('TEST 3: BOOKING FLOW');
  
  // Login as customer
  await supabase.auth.signInWithPassword({
    email: testData.customer.email,
    password: testData.customer.password,
  });
  
  // 3.1: Create Booking
  try {
    const { data, error } = await supabase
      .from('bookings')
      .insert([
        {
          customer_id: testData.customer.id,
          vendor_id: testData.vendor.id,
          equipment_id: testData.equipment.id,
          start_date: '2024-03-01',
          end_date: '2024-03-05',
          total_days: 4,
          price_per_day: 5500,
          subtotal: 22000,
          driver_cost: 2000,
          security_deposit: 20000,
          total_amount: 44000,
          with_driver: true,
          customer_notes: 'Test booking',
          status: 'pending',
        },
      ])
      .select()
      .single();
    
    if (error) throw error;
    
    testData.booking = data;
    logTest('Create Booking', true, `Booking ID: ${data.id}`);
  } catch (error) {
    logTest('Create Booking', false, error.message);
  }
  
  // 3.2: Get Customer Bookings
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('*, equipment(*), vendor:profiles!bookings_vendor_id_fkey(*)')
      .eq('customer_id', testData.customer.id);
    
    if (error) throw error;
    
    logTest('Get Customer Bookings', data.length > 0, `Found ${data.length} bookings`);
  } catch (error) {
    logTest('Get Customer Bookings', false, error.message);
  }
  
  // 3.3: Vendor Approves Booking
  await supabase.auth.signInWithPassword({
    email: testData.vendor.email,
    password: testData.vendor.password,
  });
  
  try {
    const { data, error } = await supabase
      .from('bookings')
      .update({
        status: 'approved',
        approved_at: new Date().toISOString(),
        vendor_notes: 'Approved by test',
      })
      .eq('id', testData.booking.id)
      .select()
      .single();
    
    if (error) throw error;
    
    logTest('Vendor Approve Booking', data.status === 'approved', `Status: ${data.status}`);
  } catch (error) {
    logTest('Vendor Approve Booking', false, error.message);
  }
  
  // 3.4: Check Availability
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('id, start_date, end_date')
      .eq('equipment_id', testData.equipment.id)
      .in('status', ['pending', 'approved', 'active']);
    
    if (error) throw error;
    
    logTest('Check Availability', data.length > 0, `${data.length} active bookings`);
  } catch (error) {
    logTest('Check Availability', false, error.message);
  }
}

// ============================================
// TEST 4: PAYMENT PROCESSING
// ============================================

async function testPayments() {
  logSection('TEST 4: PAYMENT PROCESSING');
  
  // Login as customer
  await supabase.auth.signInWithPassword({
    email: testData.customer.email,
    password: testData.customer.password,
  });
  
  // 4.1: Create Payment
  try {
    const { data, error } = await supabase
      .from('payments')
      .insert([
        {
          booking_id: testData.booking.id,
          payer_id: testData.customer.id,
          receiver_id: testData.vendor.id,
          amount: 44000,
          payment_method: 'bank_transfer',
          reference_number: `REF${Date.now()}`,
          notes: 'Test payment',
          status: 'pending',
        },
      ])
      .select()
      .single();
    
    if (error) throw error;
    
    testData.payment = data;
    logTest('Create Payment', true, `Payment ID: ${data.id}`);
  } catch (error) {
    logTest('Create Payment', false, error.message);
  }
  
  // 4.2: Get Customer Payments
  try {
    const { data, error } = await supabase
      .from('payments')
      .select('*, booking:bookings(*)')
      .eq('payer_id', testData.customer.id);
    
    if (error) throw error;
    
    logTest('Get Customer Payments', data.length > 0, `Found ${data.length} payments`);
  } catch (error) {
    logTest('Get Customer Payments', false, error.message);
  }
  
  // 4.3: Get Vendor Payments
  await supabase.auth.signInWithPassword({
    email: testData.vendor.email,
    password: testData.vendor.password,
  });
  
  try {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('receiver_id', testData.vendor.id);
    
    if (error) throw error;
    
    logTest('Get Vendor Payments', data.length > 0, `Found ${data.length} payments`);
  } catch (error) {
    logTest('Get Vendor Payments', false, error.message);
  }
}

// ============================================
// TEST 5: REVIEWS
// ============================================

async function testReviews() {
  logSection('TEST 5: REVIEWS');
  
  // Login as customer
  await supabase.auth.signInWithPassword({
    email: testData.customer.email,
    password: testData.customer.password,
  });
  
  // 5.1: Create Review
  try {
    const { data, error } = await supabase
      .from('reviews')
      .insert([
        {
          booking_id: testData.booking.id,
          reviewer_id: testData.customer.id,
          reviewee_id: testData.vendor.id,
          equipment_id: testData.equipment.id,
          rating: 5,
          review_text: 'Excellent service! Highly recommended.',
          communication_rating: 5,
          condition_rating: 5,
          value_rating: 5,
        },
      ])
      .select()
      .single();
    
    if (error) throw error;
    
    testData.review = data;
    logTest('Create Review', true, `Review ID: ${data.id}`);
  } catch (error) {
    logTest('Create Review', false, error.message);
  }
  
  // 5.2: Get Equipment Reviews
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('*, reviewer:profiles!reviews_reviewer_id_fkey(full_name)')
      .eq('equipment_id', testData.equipment.id)
      .eq('is_visible', true);
    
    if (error) throw error;
    
    logTest('Get Equipment Reviews', data.length > 0, `Found ${data.length} reviews`);
  } catch (error) {
    logTest('Get Equipment Reviews', false, error.message);
  }
  
  // 5.3: Get Vendor Reviews
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .eq('reviewee_id', testData.vendor.id);
    
    if (error) throw error;
    
    logTest('Get Vendor Reviews', data.length > 0, `Found ${data.length} reviews`);
  } catch (error) {
    logTest('Get Vendor Reviews', false, error.message);
  }
}

// ============================================
// TEST 6: NOTIFICATIONS
// ============================================

async function testNotifications() {
  logSection('TEST 6: NOTIFICATIONS');
  
  // 6.1: Create Notification
  try {
    const { data, error } = await supabase
      .from('notifications')
      .insert([
        {
          user_id: testData.customer.id,
          title: 'Test Notification',
          message: 'This is a test notification',
          type: 'system',
        },
      ])
      .select()
      .single();
    
    if (error) throw error;
    
    logTest('Create Notification', true, `Notification ID: ${data.id}`);
  } catch (error) {
    logTest('Create Notification', false, error.message);
  }
  
  // 6.2: Get User Notifications
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', testData.customer.id)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    
    logTest('Get User Notifications', data.length > 0, `Found ${data.length} notifications`);
  } catch (error) {
    logTest('Get User Notifications', false, error.message);
  }
}

// ============================================
// TEST 7: ADMIN FUNCTIONS
// ============================================

async function testAdmin() {
  logSection('TEST 7: ADMIN FUNCTIONS');
  
  // 7.1: Get All Users
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);
    
    if (error) throw error;
    
    logTest('Get All Users', data.length > 0, `Found ${data.length} users`);
  } catch (error) {
    logTest('Get All Users', false, error.message);
  }
  
  // 7.2: Get Pending Equipment
  try {
    const { data, error } = await supabase
      .from('equipment')
      .select('*, vendor:profiles!equipment_vendor_id_fkey(*)')
      .eq('verification_status', 'pending');
    
    if (error) throw error;
    
    logTest('Get Pending Equipment', true, `Found ${data.length} pending equipment`);
  } catch (error) {
    logTest('Get Pending Equipment', false, error.message);
  }
  
  // 7.3: Get All Bookings
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('*, customer:profiles!bookings_customer_id_fkey(full_name), vendor:profiles!bookings_vendor_id_fkey(full_name)')
      .limit(10);
    
    if (error) throw error;
    
    logTest('Get All Bookings', data.length > 0, `Found ${data.length} bookings`);
  } catch (error) {
    logTest('Get All Bookings', false, error.message);
  }
}

// ============================================
// SUMMARY
// ============================================

function printSummary() {
  logSection('TEST SUMMARY');
  
  console.log(`Total Tests: ${results.passed + results.failed}`);
  console.log(`✅ Passed: ${results.passed}`);
  console.log(`❌ Failed: ${results.failed}`);
  console.log(`Success Rate: ${((results.passed / (results.passed + results.failed)) * 100).toFixed(1)}%`);
  
  if (results.failed > 0) {
    console.log('\n❌ Failed Tests:');
    results.tests
      .filter(t => !t.passed)
      .forEach(t => console.log(`   - ${t.name}: ${t.message}`));
  }
  
  console.log('\n' + '='.repeat(60));
  
  if (results.failed === 0) {
    console.log('🎉 ALL TESTS PASSED! Your backend is working perfectly!');
  } else {
    console.log('⚠️  Some tests failed. Please check the errors above.');
  }
  
  console.log('='.repeat(60) + '\n');
}

// ============================================
// RUN TESTS
// ============================================

runTests().catch(error => {
  console.error('Test suite failed:', error);
  process.exit(1);
});
