/**
 * Quick Test - Verify Supabase Connection
 * Run this first to check if your setup is correct
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

console.log('\n🔍 Quick Connection Test\n');
console.log('='.repeat(60));

// Check 1: Environment Variables
console.log('\n1️⃣ Checking Environment Variables...');
if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.log('❌ FAILED: Missing Supabase credentials');
  console.log('   Please check your .env file');
  process.exit(1);
}
console.log('✅ Environment variables found');
console.log(`   URL: ${SUPABASE_URL}`);
console.log(`   Key: ${SUPABASE_ANON_KEY.substring(0, 20)}...`);

// Check 2: Supabase Connection
console.log('\n2️⃣ Testing Supabase Connection...');
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testConnection() {
  try {
    // Try to query profiles table
    const { data, error } = await supabase
      .from('profiles')
      .select('count')
      .limit(1);
    
    if (error) {
      if (error.message.includes('relation') && error.message.includes('does not exist')) {
        console.log('❌ FAILED: Database tables not found');
        console.log('   You need to run the database migrations!');
        console.log('\n📝 Next Steps:');
        console.log('   1. Go to https://supabase.com/dashboard');
        console.log('   2. Open your project');
        console.log('   3. Click "SQL Editor"');
        console.log('   4. Run each migration file in order:');
        console.log('      - supabase/migrations/001_initial_schema.sql');
        console.log('      - supabase/migrations/002_row_level_security.sql');
        console.log('      - supabase/migrations/003_seed_data.sql (optional)');
        console.log('      - supabase/migrations/004_fix_phone_nullable.sql');
        console.log('      - supabase/migrations/005_add_commission_and_terms.sql');
        process.exit(1);
      }
      throw error;
    }
    
    console.log('✅ Connected to Supabase successfully');
    console.log('✅ Database tables exist');
    
  } catch (error) {
    console.log('❌ FAILED: Connection error');
    console.log(`   Error: ${error.message}`);
    process.exit(1);
  }
}

// Check 3: Test Authentication
async function testAuth() {
  console.log('\n3️⃣ Testing Authentication...');
  try {
    const timestamp = Date.now();
    const testEmail = `quicktest${timestamp}@test.com`;
    
    // Try to register a test user
    const { data, error } = await supabase.auth.signUp({
      email: testEmail,
      password: 'test123456',
      options: {
        data: {
          full_name: 'Quick Test User',
          role: 'customer',
        },
      },
    });
    
    if (error) throw error;
    
    console.log('✅ Authentication working');
    console.log(`   Test user created: ${testEmail}`);
    
    // Clean up - delete test user
    await supabase.from('profiles').delete().eq('id', data.user.id);
    
  } catch (error) {
    console.log('❌ FAILED: Authentication error');
    console.log(`   Error: ${error.message}`);
    process.exit(1);
  }
}

// Check 4: Test Database Operations
async function testDatabase() {
  console.log('\n4️⃣ Testing Database Operations...');
  try {
    // Test reading from equipment table
    const { data, error } = await supabase
      .from('equipment')
      .select('id')
      .limit(1);
    
    if (error) throw error;
    
    console.log('✅ Database queries working');
    console.log(`   Found ${data.length} equipment in database`);
    
  } catch (error) {
    console.log('❌ FAILED: Database error');
    console.log(`   Error: ${error.message}`);
    process.exit(1);
  }
}

// Run all checks
async function runChecks() {
  try {
    await testConnection();
    await testAuth();
    await testDatabase();
    
    console.log('\n' + '='.repeat(60));
    console.log('🎉 ALL CHECKS PASSED!');
    console.log('='.repeat(60));
    console.log('\n✅ Your setup is correct!');
    console.log('✅ Ready to run full test suite');
    console.log('\n📝 Next step: Run "npm test" to test all APIs\n');
    
  } catch (error) {
    console.log('\n' + '='.repeat(60));
    console.log('❌ SETUP INCOMPLETE');
    console.log('='.repeat(60));
    console.log('\nPlease fix the errors above and try again.\n');
    process.exit(1);
  }
}

runChecks();
