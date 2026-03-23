/**
 * Simple Backend Test
 * Quick test to verify Supabase connection and tables
 */

import { createClient } from '@supabase/supabase-js';

// Your Supabase credentials
const SUPABASE_URL = 'https://yaaqtogwzdfnhlbaefjf.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlhYXF0b2d3emRmbmhsYmFlZmpmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk0NTU1MDUsImV4cCI6MjA4NTAzMTUwNX0.vM61GhMSsm1dAHAGl5M4Gh83wfhNmRlQc_feJ_cHvNU';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

console.log('\n🧪 Testing Supabase Backend...\n');

async function testDatabase() {
  console.log('1️⃣ Testing Database Connection...');
  
  try {
    const { data, error } = await supabase.from('profiles').select('count');
    
    if (error) {
      console.log('❌ Database Error:', error.message);
      return false;
    }
    
    console.log('✅ Database Connected!\n');
    return true;
  } catch (err) {
    console.log('❌ Connection Failed:', err.message);
    return false;
  }
}

async function testTables() {
  console.log('2️⃣ Testing Tables...');
  
  const tables = [
    'profiles',
    'equipment',
    'bookings',
    'payments',
    'reviews',
    'disputes',
    'notifications',
    'corporate_accounts',
    'audit_logs'
  ];
  
  let allExist = true;
  
  for (const table of tables) {
    try {
      const { error } = await supabase.from(table).select('count').limit(1);
      
      if (error) {
        console.log(`❌ Table '${table}': ${error.message}`);
        allExist = false;
      } else {
        console.log(`✅ Table '${table}': Exists`);
      }
    } catch (err) {
      console.log(`❌ Table '${table}': ${err.message}`);
      allExist = false;
    }
  }
  
  console.log('');
  return allExist;
}

async function testEquipment() {
  console.log('3️⃣ Testing Equipment Data...');
  
  try {
    const { data, error } = await supabase
      .from('equipment')
      .select('*')
      .limit(5);
    
    if (error) {
      console.log('❌ Equipment Error:', error.message);
      return false;
    }
    
    console.log(`✅ Found ${data.length} equipment items`);
    if (data.length > 0) {
      console.log(`   Example: ${data[0].title}`);
    }
    console.log('');
    return true;
  } catch (err) {
    console.log('❌ Equipment Test Failed:', err.message);
    return false;
  }
}

async function testAuth() {
  console.log('4️⃣ Testing Authentication...');
  
  try {
    // Try to register a test user
    const testEmail = `test${Date.now()}@example.com`;
    const { data, error } = await supabase.auth.signUp({
      email: testEmail,
      password: 'test123456',
    });
    
    if (error) {
      console.log('⚠️  Auth Error:', error.message);
      console.log('   (This is OK if email confirmation is required)');
    } else {
      console.log('✅ Authentication Working!');
      console.log(`   Created user: ${testEmail}`);
    }
    console.log('');
    return true;
  } catch (err) {
    console.log('❌ Auth Test Failed:', err.message);
    return false;
  }
}

async function runTests() {
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║          SUPABASE BACKEND TEST                        ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');
  
  const dbConnected = await testDatabase();
  
  if (!dbConnected) {
    console.log('\n❌ Cannot proceed - Database connection failed');
    console.log('   Check your Supabase credentials in .env file\n');
    return;
  }
  
  const tablesExist = await testTables();
  const equipmentWorks = await testEquipment();
  const authWorks = await testAuth();
  
  console.log('═══════════════════════════════════════════════════════');
  console.log('SUMMARY');
  console.log('═══════════════════════════════════════════════════════');
  
  if (dbConnected && tablesExist && equipmentWorks) {
    console.log('✅ Backend is working!');
    console.log('\n🚀 Next step: npm start\n');
  } else {
    console.log('⚠️  Some tests failed');
    console.log('   Check the errors above\n');
  }
}

runTests().catch(console.error);
