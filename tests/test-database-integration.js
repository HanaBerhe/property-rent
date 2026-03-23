/**
 * Database Integration Test Script
 * Tests all use cases (UC-13 through UC-32) by verifying data and API services
 * 
 * Run with: node test-database-integration.js
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Initialize Supabase client
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Error: Supabase credentials not found in .env file');
  console.error('Please ensure EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY are set');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Test results tracker
const testResults = {
  passed: 0,
  failed: 0,
  tests: []
};

// Helper function to log test results
function logTest(name, passed, message = '') {
  const status = passed ? '✅' : '❌';
  const result = { name, passed, message };
  testResults.tests.push(result);
  
  if (passed) {
    testResults.passed++;
    console.log(`${status} ${name}`);
  } else {
    testResults.failed++;
    console.log(`${status} ${name}: ${message}`);
  }
}

// Test functions for each use case
async function testUC13_EquipmentListings() {
  try {
    const { data, error } = await supabase
      .from('equipment')
      .select('*')
      .limit(5);
    
    if (error) throw error;
    
    logTest('UC-13: Equipment Listings', data && data.length > 0, 
      data ? `Found ${data.length} equipment listings` : 'No equipment found');
    
    // Test categories
    const categories = [...new Set(data.map(e => e.category))];
    logTest('UC-13: Equipment Categories', categories.length > 0, 
      `Categories: ${categories.join(', ')}`);
    
    return data;
  } catch (error) {
    logTest('UC-13: Equipment Listings', false, error.message);
    return null;
  }
}

async function testUC14_Availability() {
  try {
    const { data, error } = await supabase
      .from('equipment')
      .select('id, title, is_available')
      .limit(3);
    
    if (error) throw error;
    
    const availableCount = data.filter(e => e.is_available).length;
    logTest('UC-14: Equipment Availability', data && data.length > 0, 
      `${availableCount}/${data.length} equipment available`);
    
    return data;
  } catch (error) {
    logTest('UC-14: Equipment Availability', false, error.message);
    return null;
  }
}

async function testUC15_16_Bookings() {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .limit(10);
    
    if (error) throw error;
    
    logTest('UC-15: Rental Requests', data && data.length > 0, 
      `Found ${data.length} bookings`);
    
    // Test booking statuses
    const statuses = data.reduce((acc, b) => {
      acc[b.status] = (acc[b.status] || 0) + 1;
      return acc;
    }, {});
    
    logTest('UC-16: Booking Statuses', Object.keys(statuses).length > 0, 
      `Statuses: ${JSON.stringify(statuses)}`);
    
    return data;
  } catch (error) {
    logTest('UC-15,16: Bookings', false, error.message);
    return null;
  }
}

async function testUC17_Messaging() {
  try {
    const { data: conversations, error: convError } = await supabase
      .from('conversations')
      .select('*')
      .limit(5);
    
    if (convError) throw convError;
    
    logTest('UC-17: Conversations', conversations && conversations.length > 0, 
      `Found ${conversations.length} conversations`);
    
    const { data: messages, error: msgError } = await supabase
      .from('messages')
      .select('*')
      .limit(10);
    
    if (msgError) throw msgError;
    
    logTest('UC-17: Messages', messages && messages.length > 0, 
      `Found ${messages.length} messages`);
    
    return { conversations, messages };
  } catch (error) {
    logTest('UC-17: Messaging', false, error.message);
    return null;
  }
}

async function testUC19_CorporateAccounts() {
  try {
    const { data, error } = await supabase
      .from('corporate_accounts')
      .select('*');
    
    if (error) throw error;
    
    logTest('UC-19: Corporate Accounts', data && data.length > 0, 
      `Found ${data.length} corporate accounts`);
    
    if (data && data.length > 0) {
      const totalCredit = data.reduce((sum, acc) => sum + parseFloat(acc.credit_limit || 0), 0);
      logTest('UC-19: Credit Limits', totalCredit > 0, 
        `Total credit: ${totalCredit.toFixed(2)} ETB`);
    }
    
    return data;
  } catch (error) {
    logTest('UC-19: Corporate Accounts', false, error.message);
    return null;
  }
}

async function testUC21_Contracts() {
  try {
    const { data, error } = await supabase
      .from('contracts')
      .select('*')
      .limit(10);
    
    if (error) throw error;
    
    logTest('UC-21: Contracts', data && data.length > 0, 
      `Found ${data.length} contracts`);
    
    if (data && data.length > 0) {
      const statuses = [...new Set(data.map(c => c.status))];
      logTest('UC-21: Contract Statuses', statuses.length > 0, 
        `Statuses: ${statuses.join(', ')}`);
    }
    
    return data;
  } catch (error) {
    logTest('UC-21: Contracts', false, error.message);
    return null;
  }
}

async function testUC22_Invoices() {
  try {
    // Test if we can query bookings for invoice generation
    const { data, error } = await supabase
      .from('bookings')
      .select('id, total_amount, customer_id, created_at')
      .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
      .limit(10);
    
    if (error) throw error;
    
    const totalAmount = data.reduce((sum, b) => sum + parseFloat(b.total_amount || 0), 0);
    
    logTest('UC-22: Invoice Data', data && data.length > 0, 
      `${data.length} bookings, Total: ${totalAmount.toFixed(2)} ETB`);
    
    return data;
  } catch (error) {
    logTest('UC-22: Invoice Data', false, error.message);
    return null;
  }
}

async function testUC24_EquipmentVerification() {
  try {
    const { data, error } = await supabase
      .from('equipment')
      .select('id, title, verification_status')
      .limit(10);
    
    if (error) throw error;
    
    const pending = data.filter(e => e.verification_status === 'pending').length;
    const verified = data.filter(e => e.verification_status === 'verified').length;
    
    logTest('UC-24: Equipment Verification', data && data.length > 0, 
      `Pending: ${pending}, Verified: ${verified}`);
    
    return data;
  } catch (error) {
    logTest('UC-24: Equipment Verification', false, error.message);
    return null;
  }
}

async function testUC25_UserManagement() {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, role, full_name, is_active')
      .limit(10);
    
    if (error) throw error;
    
    const roles = data.reduce((acc, p) => {
      acc[p.role] = (acc[p.role] || 0) + 1;
      return acc;
    }, {});
    
    logTest('UC-25: User Management', data && data.length > 0, 
      `Users by role: ${JSON.stringify(roles)}`);
    
    return data;
  } catch (error) {
    logTest('UC-25: User Management', false, error.message);
    return null;
  }
}

async function testUC27_Disputes() {
  try {
    const { data, error } = await supabase
      .from('disputes')
      .select('*')
      .limit(10);
    
    if (error) throw error;
    
    logTest('UC-27: Disputes', data && data.length >= 0, 
      `Found ${data.length} disputes`);
    
    if (data && data.length > 0) {
      const statuses = [...new Set(data.map(d => d.status))];
      logTest('UC-27: Dispute Statuses', statuses.length > 0, 
        `Statuses: ${statuses.join(', ')}`);
    }
    
    return data;
  } catch (error) {
    logTest('UC-27: Disputes', false, error.message);
    return null;
  }
}

async function testUC28_Payments() {
  try {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .limit(10);
    
    if (error) throw error;
    
    logTest('UC-28: Payments', data && data.length > 0, 
      `Found ${data.length} payments`);
    
    if (data && data.length > 0) {
      const totalAmount = data.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);
      const totalCommission = data.reduce((sum, p) => sum + parseFloat(p.commission_amount || 0), 0);
      
      logTest('UC-28: Payment Amounts', totalAmount > 0, 
        `Total: ${totalAmount.toFixed(2)} ETB, Commission: ${totalCommission.toFixed(2)} ETB`);
    }
    
    return data;
  } catch (error) {
    logTest('UC-28: Payments', false, error.message);
    return null;
  }
}

async function testUC30_Notifications() {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .limit(10);
    
    if (error) throw error;
    
    logTest('UC-30: Notifications', data && data.length > 0, 
      `Found ${data.length} notifications`);
    
    if (data && data.length > 0) {
      const types = [...new Set(data.map(n => n.type))];
      const unread = data.filter(n => !n.is_read).length;
      
      logTest('UC-30: Notification Types', types.length > 0, 
        `Types: ${types.join(', ')}, Unread: ${unread}`);
    }
    
    return data;
  } catch (error) {
    logTest('UC-30: Notifications', false, error.message);
    return null;
  }
}

async function testUC31_32_Analytics() {
  try {
    // Test commission calculation data
    const { data: bookings, error: bookingError } = await supabase
      .from('bookings')
      .select('id, total_amount, status')
      .eq('status', 'completed')
      .limit(10);
    
    if (bookingError) throw bookingError;
    
    const totalRevenue = bookings.reduce((sum, b) => sum + parseFloat(b.total_amount || 0), 0);
    const commission = totalRevenue * 0.05;
    
    logTest('UC-31: Commission Calculation', bookings && bookings.length > 0, 
      `Revenue: ${totalRevenue.toFixed(2)} ETB, Commission (5%): ${commission.toFixed(2)} ETB`);
    
    // Test analytics data availability
    const { data: equipment, error: equipError } = await supabase
      .from('equipment')
      .select('category')
      .eq('is_active', true);
    
    if (equipError) throw equipError;
    
    const categoryCount = equipment.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + 1;
      return acc;
    }, {});
    
    logTest('UC-32: Analytics Data', Object.keys(categoryCount).length > 0, 
      `Equipment by category: ${JSON.stringify(categoryCount)}`);
    
    return { bookings, equipment };
  } catch (error) {
    logTest('UC-31,32: Analytics', false, error.message);
    return null;
  }
}

async function testInsuranceSystem() {
  try {
    const { data: policies, error: policyError } = await supabase
      .from('insurance_policies')
      .select('*')
      .limit(5);
    
    if (policyError) throw policyError;
    
    logTest('Insurance Policies', policies && policies.length > 0, 
      `Found ${policies.length} insurance policies`);
    
    const { data: claims, error: claimError } = await supabase
      .from('insurance_claims')
      .select('*')
      .limit(5);
    
    if (claimError) throw claimError;
    
    logTest('Insurance Claims', claims && claims.length >= 0, 
      `Found ${claims.length} insurance claims`);
    
    return { policies, claims };
  } catch (error) {
    logTest('Insurance System', false, error.message);
    return null;
  }
}

async function testMaintenanceSystem() {
  try {
    const { data: maintenance, error: maintError } = await supabase
      .from('maintenance_records')
      .select('*')
      .limit(5);
    
    if (maintError) throw maintError;
    
    logTest('Maintenance Records', maintenance && maintenance.length > 0, 
      `Found ${maintenance.length} maintenance records`);
    
    const { data: performance, error: perfError } = await supabase
      .from('performance_records')
      .select('*')
      .limit(5);
    
    if (perfError) throw perfError;
    
    logTest('Performance Records', performance && performance.length > 0, 
      `Found ${performance.length} performance records`);
    
    return { maintenance, performance };
  } catch (error) {
    logTest('Maintenance System', false, error.message);
    return null;
  }
}

// Main test runner
async function runAllTests() {
  console.log('\n========================================');
  console.log('DATABASE INTEGRATION TEST');
  console.log('Testing UC-13 through UC-32');
  console.log('========================================\n');
  
  console.log('📊 Testing Database Tables and Data...\n');
  
  // Run all tests
  await testUC13_EquipmentListings();
  await testUC14_Availability();
  await testUC15_16_Bookings();
  await testUC17_Messaging();
  await testUC19_CorporateAccounts();
  await testUC21_Contracts();
  await testUC22_Invoices();
  await testUC24_EquipmentVerification();
  await testUC25_UserManagement();
  await testUC27_Disputes();
  await testUC28_Payments();
  await testUC30_Notifications();
  await testUC31_32_Analytics();
  await testInsuranceSystem();
  await testMaintenanceSystem();
  
  // Print summary
  console.log('\n========================================');
  console.log('TEST SUMMARY');
  console.log('========================================');
  console.log(`✅ Passed: ${testResults.passed}`);
  console.log(`❌ Failed: ${testResults.failed}`);
  console.log(`📊 Total: ${testResults.tests.length}`);
  console.log(`📈 Success Rate: ${((testResults.passed / testResults.tests.length) * 100).toFixed(1)}%`);
  console.log('========================================\n');
  
  if (testResults.failed > 0) {
    console.log('Failed Tests:');
    testResults.tests
      .filter(t => !t.passed)
      .forEach(t => console.log(`  ❌ ${t.name}: ${t.message}`));
    console.log('');
  }
  
  // Exit with appropriate code
  process.exit(testResults.failed > 0 ? 1 : 0);
}

// Run tests
runAllTests().catch(error => {
  console.error('❌ Test runner error:', error);
  process.exit(1);
});
