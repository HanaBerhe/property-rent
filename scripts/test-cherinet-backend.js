/**
 * Cherinet's Backend Test Suite
 * Comprehensive testing for all backend features
 * 
 * Usage: node scripts/test-cherinet-backend.js
 */

// Polyfill for Node.js environment
import { URL, URLSearchParams } from 'url';
global.URL = URL;
global.URLSearchParams = URLSearchParams;

import { createClient } from '@supabase/supabase-js';
import { registerUser, loginUser, getCurrentAuthUser } from '../src/api/supabase/auth.service.js';
import { createEquipment, getEquipment, getEquipmentById } from '../src/api/supabase/equipment.service.js';
import { createBooking, getCustomerBookings, checkAvailability } from '../src/api/supabase/booking.service.js';

// Initialize Supabase client for testing
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://yaaqtogwzdfnhlbaefjf.supabase.co';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlhYXF0b2d3emRmbmhsYmFlZmpmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk0NTU1MDUsImV4cCI6MjA4NTAzMTUwNX0.vM61GhMSsm1dAHAGl5M4Gh83wfhNmRlQc_feJ_cHvNU';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m',
  magenta: '\x1b[35m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function section(title) {
  console.log('\n' + '='.repeat(60));
  log(title, 'blue');
  console.log('='.repeat(60) + '\n');
}

function test(name, passed, details = '') {
  const icon = passed ? '✅' : '❌';
  const color = passed ? 'green' : 'red';
  log(`${icon} ${name}`, color);
  if (details) {
    console.log(`   ${details}`);
  }
}

// Test data
const testData = {
  customer: {
    email: 'testcustomer@ethioz.com',
    phone: '+251911111111',
    password: 'test123456',
    fullName: 'Test Customer',
    role: 'customer',
  },
  vendor: {
    email: 'testvendor@ethioz.com',
    phone: '+251922222222',
    password: 'test123456',
    fullName: 'Test Vendor',
    role: 'vendor',
    additionalData: {
      businessName: 'Test Equipment Rental',
      city: 'Addis Ababa',
      region: 'Addis Ababa',
    },
  },
};

let testResults = {
  passed: 0,
  failed: 0,
  total: 0,
};

function recordTest(passed) {
  testResults.total++;
  if (passed) {
    testResults.passed++;
  } else {
    testResults.failed++;
  }
}

// Test functions
async function testDatabaseConnection() {
  section('1. DATABASE CONNECTION');
  
  try {
    const { data, error } = await supabase.from('profiles').select('count');
    const passed = !error;
    test('Database Connection', passed, error ? error.message : 'Connected successfully');
    recordTest(passed);
    return passed;
  } catch (error) {
    test('Database Connection', false, error.message);
    recordTest(false);
    return false;
  }
}

async function testDatabaseTables() {
  section('2. DATABASE TABLES');
  
  const tables = [
    'profiles',
    'equipment',
    'bookings',
    'payments',
    'reviews',
    'disputes',
    'notifications',
    'corporate_accounts',
    'audit_logs',
  ];

  for (const table of tables) {
    try {
      const { error } = await supabase.from(table).select('count').limit(1);
      const passed = !error;
      test(`Table: ${table}`, passed, error ? error.message : 'Exists');
      recordTest(passed);
    } catch (error) {
      test(`Table: ${table}`, false, error.message);
      recordTest(false);
    }
  }
}

async function testAuthentication() {
  section('3. AUTHENTICATION');
  
  let customerId, vendorId;

  // Test 1: Register Customer
  try {
    log('Registering customer...', 'yellow');
    const result = await registerUser(testData.customer);
    const passed = result.success;
    test('Register Customer', passed, passed ? `ID: ${result.profile?.id}` : result.error);
    recordTest(passed);
    if (passed) customerId = result.profile.id;
  } catch (error) {
    test('Register Customer', false, error.message);
    recordTest(false);
  }

  await delay(1000);

  // Test 2: Register Vendor
  try {
    log('Registering vendor...', 'yellow');
    const result = await registerUser(testData.vendor);
    const passed = result.success;
    test('Register Vendor', passed, passed ? `ID: ${result.profile?.id}` : result.error);
    recordTest(passed);
    if (passed) vendorId = result.profile.id;
  } catch (error) {
    test('Register Vendor', false, error.message);
    recordTest(false);
  }

  await delay(1000);

  // Test 3: Login
  try {
    log('Logging in...', 'yellow');
    const result = await loginUser(testData.customer.email, testData.customer.password);
    const passed = result.success;
    test('Login', passed, passed ? 'Logged in successfully' : result.error);
    recordTest(passed);
  } catch (error) {
    test('Login', false, error.message);
    recordTest(false);
  }

  await delay(1000);

  // Test 4: Get Current User
  try {
    log('Getting current user...', 'yellow');
    const user = await getCurrentAuthUser();
    const passed = !!user;
    test('Get Current User', passed, passed ? `User: ${user.profile?.full_name}` : 'No user');
    recordTest(passed);
  } catch (error) {
    test('Get Current User', false, error.message);
    recordTest(false);
  }

  return { customerId, vendorId };
}

async function testEquipmentManagement(vendorId) {
  section('4. EQUIPMENT MANAGEMENT');
  
  let equipmentId;

  if (!vendorId) {
    log('⚠️  Skipping equipment tests (no vendor ID)', 'yellow');
    return null;
  }

  // Login as vendor
  await loginUser(testData.vendor.email, testData.vendor.password);
  await delay(1000);

  // Test 1: Create Equipment
  try {
    log('Creating equipment...', 'yellow');
    const result = await createEquipment({
      vendor_id: vendorId,
      title: 'Toyota Hilux 2020',
      description: 'Reliable pickup truck for construction',
      category: 'truck',
      price_per_day: 2500,
      city: 'Addis Ababa',
      region: 'Addis Ababa',
      with_driver: true,
      driver_cost_per_day: 500,
      brand: 'Toyota',
      model: 'Hilux',
      year: 2020,
    });
    const passed = result.success;
    test('Create Equipment', passed, passed ? `ID: ${result.equipment?.id}` : result.error);
    recordTest(passed);
    if (passed) equipmentId = result.equipment.id;
  } catch (error) {
    test('Create Equipment', false, error.message);
    recordTest(false);
  }

  await delay(1000);

  // Test 2: Get Equipment List
  try {
    log('Fetching equipment list...', 'yellow');
    const result = await getEquipment({ city: 'Addis Ababa' });
    const passed = result.success;
    test('Get Equipment List', passed, passed ? `Found ${result.equipment?.length} items` : result.error);
    recordTest(passed);
  } catch (error) {
    test('Get Equipment List', false, error.message);
    recordTest(false);
  }

  await delay(1000);

  // Test 3: Get Equipment by ID
  if (equipmentId) {
    try {
      log('Fetching equipment details...', 'yellow');
      const result = await getEquipmentById(equipmentId);
      const passed = result.success;
      test('Get Equipment by ID', passed, passed ? `Title: ${result.equipment?.title}` : result.error);
      recordTest(passed);
    } catch (error) {
      test('Get Equipment by ID', false, error.message);
      recordTest(false);
    }
  }

  await delay(1000);

  // Test 4: Filter by Category
  try {
    log('Filtering by category...', 'yellow');
    const result = await getEquipment({ category: 'truck' });
    const passed = result.success;
    test('Filter by Category', passed, passed ? `Found ${result.equipment?.length} trucks` : result.error);
    recordTest(passed);
  } catch (error) {
    test('Filter by Category', false, error.message);
    recordTest(false);
  }

  return equipmentId;
}

async function testBookingWorkflow(customerId, vendorId, equipmentId) {
  section('5. BOOKING WORKFLOW');
  
  if (!customerId || !vendorId || !equipmentId) {
    log('⚠️  Skipping booking tests (missing IDs)', 'yellow');
    return;
  }

  // Login as customer
  await loginUser(testData.customer.email, testData.customer.password);
  await delay(1000);

  // Test 1: Check Availability
  try {
    log('Checking availability...', 'yellow');
    const result = await checkAvailability(equipmentId, '2026-02-01', '2026-02-05');
    const passed = result.success;
    test('Check Availability', passed, passed ? `Available: ${result.isAvailable}` : result.error);
    recordTest(passed);
  } catch (error) {
    test('Check Availability', false, error.message);
    recordTest(false);
  }

  await delay(1000);

  // Test 2: Create Booking
  try {
    log('Creating booking...', 'yellow');
    const result = await createBooking({
      customerId,
      vendorId,
      equipmentId,
      startDate: '2026-02-01',
      endDate: '2026-02-05',
      pricePerDay: 2500,
      totalDays: 4,
      withDriver: true,
      driverCost: 2000,
      customerNotes: 'Test booking',
    });
    const passed = result.success;
    test('Create Booking', passed, passed ? `ID: ${result.booking?.id}` : result.error);
    recordTest(passed);
  } catch (error) {
    test('Create Booking', false, error.message);
    recordTest(false);
  }

  await delay(1000);

  // Test 3: Get Customer Bookings
  try {
    log('Fetching customer bookings...', 'yellow');
    const result = await getCustomerBookings(customerId);
    const passed = result.success;
    test('Get Customer Bookings', passed, passed ? `Found ${result.bookings?.length} bookings` : result.error);
    recordTest(passed);
  } catch (error) {
    test('Get Customer Bookings', false, error.message);
    recordTest(false);
  }
}

async function testCommunicationUtils() {
  section('6. COMMUNICATION UTILITIES');
  
  const { formatEthiopianPhone, isValidEthiopianPhone } = await import('../src/utils/communication.js');

  // Test 1: Format Phone Numbers
  try {
    const tests = [
      { input: '0911234567', expected: '+251911234567' },
      { input: '911234567', expected: '+251911234567' },
      { input: '+251911234567', expected: '+251911234567' },
    ];

    let allPassed = true;
    for (const t of tests) {
      const result = formatEthiopianPhone(t.input);
      if (result !== t.expected) {
        allPassed = false;
        break;
      }
    }

    test('Format Ethiopian Phone', allPassed, allPassed ? 'All formats work' : 'Some formats failed');
    recordTest(allPassed);
  } catch (error) {
    test('Format Ethiopian Phone', false, error.message);
    recordTest(false);
  }

  // Test 2: Validate Phone Numbers
  try {
    const validPhone = isValidEthiopianPhone('+251911234567');
    const invalidPhone = !isValidEthiopianPhone('123');
    const passed = validPhone && invalidPhone;
    test('Validate Ethiopian Phone', passed, passed ? 'Validation works' : 'Validation failed');
    recordTest(passed);
  } catch (error) {
    test('Validate Ethiopian Phone', false, error.message);
    recordTest(false);
  }
}

async function testNetworkOptimization() {
  section('7. NETWORK OPTIMIZATION');
  
  const { checkNetworkConnection, cacheData, getCachedData } = await import('../src/utils/networkOptimization.js');

  // Test 1: Check Network
  try {
    const network = await checkNetworkConnection();
    const passed = network.hasOwnProperty('isConnected');
    test('Check Network Connection', passed, passed ? `Connected: ${network.isConnected}` : 'Failed');
    recordTest(passed);
  } catch (error) {
    test('Check Network Connection', false, error.message);
    recordTest(false);
  }

  // Test 2: Cache Data
  try {
    const testData = { test: 'data' };
    const cacheResult = await cacheData('test_key', testData);
    const passed = cacheResult.success;
    test('Cache Data', passed, passed ? 'Data cached' : cacheResult.error);
    recordTest(passed);
  } catch (error) {
    test('Cache Data', false, error.message);
    recordTest(false);
  }

  // Test 3: Get Cached Data
  try {
    const cached = await getCachedData('test_key');
    const passed = cached !== null && cached.test === 'data';
    test('Get Cached Data', passed, passed ? 'Data retrieved' : 'Failed to retrieve');
    recordTest(passed);
  } catch (error) {
    test('Get Cached Data', false, error.message);
    recordTest(false);
  }
}

function printSummary() {
  section('TEST SUMMARY');
  
  log(`Total Tests: ${testResults.total}`, 'blue');
  log(`Passed: ${testResults.passed}`, 'green');
  log(`Failed: ${testResults.failed}`, testResults.failed > 0 ? 'red' : 'green');
  
  const percentage = ((testResults.passed / testResults.total) * 100).toFixed(1);
  log(`\nSuccess Rate: ${percentage}%`, percentage >= 80 ? 'green' : 'red');

  if (testResults.failed === 0) {
    log('\n🎉 All tests passed! Backend is ready!', 'green');
  } else {
    log('\n⚠️  Some tests failed. Check errors above.', 'yellow');
  }
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Main test runner
async function runAllTests() {
  log('\n╔════════════════════════════════════════════════════════╗', 'magenta');
  log('║     CHERINET\'S BACKEND TEST SUITE                     ║', 'magenta');
  log('╚════════════════════════════════════════════════════════╝', 'magenta');

  try {
    // Test 1: Database Connection
    const connected = await testDatabaseConnection();
    if (!connected) {
      log('\n❌ Cannot proceed without database connection', 'red');
      log('Please check your .env file and Supabase setup', 'yellow');
      return;
    }

    // Test 2: Database Tables
    await testDatabaseTables();

    // Test 3: Authentication
    const { customerId, vendorId } = await testAuthentication();

    // Test 4: Equipment Management
    const equipmentId = await testEquipmentManagement(vendorId);

    // Test 5: Booking Workflow
    await testBookingWorkflow(customerId, vendorId, equipmentId);

    // Test 6: Communication Utils
    await testCommunicationUtils();

    // Test 7: Network Optimization
    await testNetworkOptimization();

    // Print Summary
    printSummary();

  } catch (error) {
    log(`\n❌ Fatal error: ${error.message}`, 'red');
    console.error(error);
  }
}

// Run tests
runAllTests().catch(error => {
  log(`\n❌ Test suite error: ${error.message}`, 'red');
  process.exit(1);
});
