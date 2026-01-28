/**
 * Real User Sign Up Test
 * Tests sign up with Cherinet's real email
 */

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

console.log('\n🔧 Supabase Configuration:');
console.log('URL:', SUPABASE_URL);
console.log('Key:', SUPABASE_ANON_KEY ? '✅ Set' : '❌ Missing');

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Real user data
const userEmail = 'cherinetwoyesa55@gmail.com';
const userPassword = 'Cherinet123!'; // You can change this
const userName = 'Cherinet Woyesa';

async function signUpRealUser() {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║   REAL USER SIGN UP TEST              ║');
  console.log('╚════════════════════════════════════════╝');

  console.log('\n📝 Signing up with:');
  console.log('Email:', userEmail);
  console.log('Name:', userName);
  console.log('Password:', userPassword);
  
  try {
    // Step 1: Sign up with Supabase Auth
    console.log('\n⏳ Step 1: Creating auth user...');
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: userEmail,
      password: userPassword,
      options: {
        data: {
          full_name: userName,
          role: 'customer',
        },
      },
    });

    if (authError) {
      console.log('❌ Auth Sign Up Failed:', authError.message);
      
      // Check if user already exists
      if (authError.message.includes('already registered')) {
        console.log('\n💡 User already exists! Trying to sign in instead...');
        return await signInRealUser();
      }
      
      return false;
    }

    console.log('✅ Auth user created!');
    console.log('User ID:', authData.user?.id);
    console.log('Email:', authData.user?.email);
    console.log('Email Confirmed:', authData.user?.email_confirmed_at ? '✅ Yes' : '⚠️  No (check email)');

    // Step 2: Create profile
    if (authData.user) {
      console.log('\n⏳ Step 2: Creating profile...');
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .insert([
          {
            id: authData.user.id,
            role: 'customer',
            full_name: userName,
            email: userEmail,
            phone: null,
            city: 'Addis Ababa',
            region: 'Addis Ababa',
          },
        ])
        .select()
        .single();

      if (profileError) {
        console.log('❌ Profile Creation Failed:', profileError.message);
        console.log('\n🔍 Checking if profile already exists...');
        
        // Try to fetch existing profile
        const { data: existingProfile, error: fetchError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authData.user.id)
          .single();

        if (existingProfile) {
          console.log('✅ Profile already exists!');
          console.log('Profile:', existingProfile);
        } else {
          console.log('❌ Could not fetch profile:', fetchError?.message);
        }
      } else {
        console.log('✅ Profile created successfully!');
        console.log('Profile ID:', profile.id);
        console.log('Name:', profile.full_name);
        console.log('Role:', profile.role);
      }
    }

    // Check email confirmation status
    if (!authData.user?.email_confirmed_at) {
      console.log('\n⚠️  EMAIL CONFIRMATION REQUIRED');
      console.log('Please check your email:', userEmail);
      console.log('Click the confirmation link, then run this script again to sign in');
    }

    return true;
  } catch (error) {
    console.log('❌ Unexpected Error:', error.message);
    return false;
  }
}

async function signInRealUser() {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║   REAL USER SIGN IN TEST              ║');
  console.log('╚════════════════════════════════════════╝');

  console.log('\n🔐 Signing in with:');
  console.log('Email:', userEmail);
  
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: userEmail,
      password: userPassword,
    });

    if (error) {
      console.log('❌ Sign In Failed:', error.message);
      
      if (error.message.includes('Email not confirmed')) {
        console.log('\n⚠️  EMAIL NOT CONFIRMED');
        console.log('Please check your email:', userEmail);
        console.log('Click the confirmation link to activate your account');
        console.log('\nOR disable email confirmation in Supabase Dashboard:');
        console.log('1. Go to Authentication > Providers');
        console.log('2. Click on Email provider');
        console.log('3. Uncheck "Confirm email"');
        console.log('4. Save and try again');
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
      console.log('City:', profile.city);
      console.log('Member Since:', profile.created_at);
    }

    console.log('\n🎉 SUCCESS! You can now use these credentials in the app:');
    console.log('Email:', userEmail);
    console.log('Password:', userPassword);

    return true;
  } catch (error) {
    console.log('❌ Unexpected Error:', error.message);
    return false;
  }
}

async function checkExistingUser() {
  console.log('\n🔍 Checking if user already exists...');
  
  try {
    // Try to sign in first
    const { data, error } = await supabase.auth.signInWithPassword({
      email: userEmail,
      password: userPassword,
    });

    if (!error) {
      console.log('✅ User already exists and can sign in!');
      return 'exists_and_confirmed';
    }

    if (error.message.includes('Email not confirmed')) {
      console.log('⚠️  User exists but email not confirmed');
      return 'exists_not_confirmed';
    }

    if (error.message.includes('Invalid login credentials')) {
      console.log('⚠️  User might exist with different password');
      return 'exists_wrong_password';
    }

    console.log('ℹ️  User does not exist');
    return 'not_exists';
  } catch (error) {
    console.log('❌ Error checking user:', error.message);
    return 'error';
  }
}

async function main() {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║   CHERINET\'S ACCOUNT SETUP            ║');
  console.log('╚════════════════════════════════════════╝');

  // Check if user exists
  const status = await checkExistingUser();

  if (status === 'exists_and_confirmed') {
    console.log('\n✅ Your account is ready!');
    console.log('You can sign in with:');
    console.log('Email:', userEmail);
    console.log('Password:', userPassword);
    
    // Show profile
    await signInRealUser();
  } else if (status === 'exists_not_confirmed') {
    console.log('\n⚠️  Your account exists but needs email confirmation');
    console.log('Please check your email:', userEmail);
    console.log('Click the confirmation link, then run this script again');
  } else if (status === 'exists_wrong_password') {
    console.log('\n⚠️  User exists but password is incorrect');
    console.log('Try signing in with your actual password');
    console.log('Or reset your password in Supabase Dashboard');
  } else {
    // User doesn't exist, create new account
    await signUpRealUser();
  }
}

main().catch(error => {
  console.log('\n❌ Fatal error:', error.message);
  process.exit(1);
});
