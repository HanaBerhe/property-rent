/**
 * Fix Profile and Test Sign In
 * This will create your profile properly
 */

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const userEmail = 'cherinetwoyesa55@gmail.com';
const userPassword = 'Cherinet2026!';

console.log('\n╔════════════════════════════════════════╗');
console.log('║   FIX PROFILE AND TEST                ║');
console.log('╚════════════════════════════════════════╝');

async function fixProfile() {
  console.log('\n⏳ Step 1: Signing in...');
  
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: userEmail,
    password: userPassword,
  });

  if (authError) {
    console.log('❌ Sign in failed:', authError.message);
    return false;
  }

  console.log('✅ Signed in successfully!');
  console.log('User ID:', authData.user.id);

  console.log('\n⏳ Step 2: Checking existing profile...');
  
  const { data: existingProfile, error: fetchError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', authData.user.id)
    .maybeSingle();

  if (existingProfile) {
    console.log('✅ Profile already exists!');
    console.log('Profile:', existingProfile);
    return true;
  }

  console.log('ℹ️  No profile found, creating one...');

  console.log('\n⏳ Step 3: Creating profile with phone...');
  
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .insert([
      {
        id: authData.user.id,
        role: 'customer',
        full_name: 'Cherinet Woyesa',
        email: userEmail,
        phone: '+251900000000', // Default phone number
        city: 'Addis Ababa',
        region: 'Addis Ababa',
      },
    ])
    .select()
    .single();

  if (profileError) {
    console.log('❌ Profile creation failed:', profileError.message);
    console.log('\n💡 The phone column might be required.');
    console.log('You need to run this SQL in Supabase SQL Editor:');
    console.log('ALTER TABLE profiles ALTER COLUMN phone DROP NOT NULL;');
    return false;
  }

  console.log('✅ Profile created successfully!');
  console.log('Profile:', profile);
  return true;
}

async function testFullFlow() {
  console.log('\n⏳ Step 4: Testing full authentication flow...');
  
  const { data, error } = await supabase.auth.signInWithPassword({
    email: userEmail,
    password: userPassword,
  });

  if (error) {
    console.log('❌ Sign in failed:', error.message);
    return false;
  }

  console.log('✅ Sign in successful!');

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', data.user.id)
    .single();

  if (profileError) {
    console.log('❌ Profile fetch failed:', profileError.message);
    return false;
  }

  console.log('✅ Profile fetched successfully!');
  console.log('\n📋 Your Profile:');
  console.log('Name:', profile.full_name);
  console.log('Email:', profile.email);
  console.log('Phone:', profile.phone);
  console.log('Role:', profile.role);
  console.log('City:', profile.city);
  console.log('Member Since:', new Date(profile.created_at).toLocaleDateString());

  return true;
}

async function main() {
  const profileFixed = await fixProfile();
  
  if (!profileFixed) {
    console.log('\n⚠️  Profile creation failed');
    console.log('\n📝 MANUAL FIX REQUIRED:');
    console.log('1. Go to: https://supabase.com/dashboard/project/yaaqtogwzdfnhlbaefjf/editor');
    console.log('2. Click "SQL Editor"');
    console.log('3. Run this SQL:');
    console.log('   ALTER TABLE profiles ALTER COLUMN phone DROP NOT NULL;');
    console.log('4. Then run this script again');
    return;
  }

  const testPassed = await testFullFlow();

  if (testPassed) {
    console.log('\n🎉 SUCCESS! Everything is working!');
    console.log('\n✅ You can now use the web app with:');
    console.log('Email:', userEmail);
    console.log('Password:', userPassword);
    console.log('\n📱 Open: http://localhost:8081');
    console.log('Click "Sign In" and use your credentials');
  }
}

main().catch(error => {
  console.log('\n❌ Fatal error:', error.message);
  process.exit(1);
});
