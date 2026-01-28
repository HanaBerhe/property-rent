/**
 * Simple Authentication Test
 * Tests sign up and sign in with Supabase
 */

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

console.log('\n🔧 Supabase Configuration:');
console.log('URL:', SUPABASE_URL);
console.log('Key:', SUPABASE_ANON_KEY ? '✅ Set' : '❌ Missing');

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Test data
const testEmail = `test${Date.now()}@ethioz.com`;
const testPassword = 'Test123456!';
const testName = 'Test User';

async function testSignUp() {
  console.log('\n📝 Testing Sign Up...');
  console.log('Email:', testEmail);
  console.log('Password:', testPassword);
  
  try {
    const { data, error } = await supabase.auth.signUp({
      email: testEmail,
      password: testPassword,
      options: {
        data: {
          full_name: testName,
          role: 'customer',
        },
      },
    });

    if (error) {
      console.log('❌ Sign Up Failed:', error.message);
      return null;
    }

    console.log('✅ Sign Up Successful!');
    console.log('User ID:', data.user?.id);
    console.log('Email:', data.user?.email);
    
    // Create profile
    if (data.user) {
      console.log('\n📝 Creating profile...');
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .insert([
          {
            id: data.user.id,
            role: 'customer',
            full_name: testName,
            email: testEmail,
          },
        ])
        .select()
        .single();

      if (profileError) {
        console.log('❌ Profile Creation Failed:', profileError.message);
      } else {
        console.log('✅ Profile Created!');
        console.log('Profile:', profile);
      }
    }

    return data.user;
  } catch (error) {
    console.log('❌ Error:', error.message);
    return null;
  }
}

async function testSignIn() {
  console.log('\n🔐 Testing Sign In...');
  console.log('Email:', testEmail);
  
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: testEmail,
      password: testPassword,
    });

    if (error) {
      console.log('❌ Sign In Failed:', error.message);
      
      if (error.message.includes('Email not confirmed')) {
        console.log('\n⚠️  EMAIL CONFIRMATION REQUIRED!');
        console.log('');
        console.log('To fix this, you have 2 options:');
        console.log('');
        console.log('Option 1: Disable email confirmation (RECOMMENDED FOR TESTING)');
        console.log('  1. Go to https://supabase.com/dashboard');
        console.log('  2. Select your project');
        console.log('  3. Go to Authentication > Providers');
        console.log('  4. Click on Email provider');
        console.log('  5. UNCHECK "Confirm email"');
        console.log('  6. Click Save');
        console.log('  7. Run this test again');
        console.log('');
        console.log('Option 2: Check your email and click the confirmation link');
        console.log('');
      }
      
      return false;
    }

    console.log('✅ Sign In Successful!');
    console.log('User ID:', data.user?.id);
    console.log('Email:', data.user?.email);
    console.log('Session:', data.session ? '✅ Active' : '❌ None');

    // Fetch profile
    console.log('\n📋 Fetching profile...');
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    if (profileError) {
      console.log('❌ Profile Fetch Failed:', profileError.message);
    } else {
      console.log('✅ Profile Fetched!');
      console.log('Name:', profile.full_name);
      console.log('Role:', profile.role);
    }

    return true;
  } catch (error) {
    console.log('❌ Error:', error.message);
    return false;
  }
}

async function testDatabaseConnection() {
  console.log('\n🔌 Testing Database Connection...');
  
  try {
    const { data, error } = await supabase.from('profiles').select('count').limit(1);
    
    if (error) {
      console.log('❌ Database Connection Failed:', error.message);
      return false;
    }
    
    console.log('✅ Database Connected!');
    return true;
  } catch (error) {
    console.log('❌ Error:', error.message);
    return false;
  }
}

async function runTests() {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║   AUTHENTICATION TEST SUITE           ║');
  console.log('╚════════════════════════════════════════╝');

  // Test 1: Database Connection
  const connected = await testDatabaseConnection();
  if (!connected) {
    console.log('\n❌ Cannot proceed without database connection');
    console.log('Please check your .env file');
    return;
  }

  // Test 2: Sign Up
  const user = await testSignUp();
  if (!user) {
    console.log('\n❌ Sign up failed, cannot test sign in');
    return;
  }

  // Wait a bit for the user to be fully created
  console.log('\n⏳ Waiting 2 seconds...');
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Test 3: Sign In
  const signedIn = await testSignIn();

  // Summary
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║   TEST SUMMARY                        ║');
  console.log('╚════════════════════════════════════════╝');
  console.log('Database Connection:', connected ? '✅' : '❌');
  console.log('Sign Up:', user ? '✅' : '❌');
  console.log('Sign In:', signedIn ? '✅' : '❌');

  if (connected && user && signedIn) {
    console.log('\n🎉 All tests passed!');
    console.log('\n✅ Your authentication is working correctly!');
    console.log('You can now use these credentials in the app:');
    console.log('Email:', testEmail);
    console.log('Password:', testPassword);
  } else {
    console.log('\n⚠️  Some tests failed');
  }
}

runTests().catch(error => {
  console.log('\n❌ Fatal error:', error.message);
  process.exit(1);
});
