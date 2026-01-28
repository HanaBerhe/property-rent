/**
 * Sign In Test for Cherinet
 * Try to sign in with your existing account
 */

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';
import readline from 'readline';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const userEmail = 'cherinetwoyesa55@gmail.com';

// Create readline interface for password input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function askPassword() {
  return new Promise((resolve) => {
    rl.question('Enter your password: ', (password) => {
      resolve(password);
    });
  });
}

async function signIn(password) {
  console.log('\n🔐 Attempting to sign in...');
  console.log('Email:', userEmail);
  
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: userEmail,
      password: password,
    });

    if (error) {
      console.log('❌ Sign In Failed:', error.message);
      
      if (error.message.includes('Email not confirmed')) {
        console.log('\n⚠️  EMAIL NOT CONFIRMED');
        console.log('Check your email and click the confirmation link');
        console.log('\nOR go to Supabase Dashboard:');
        console.log('https://supabase.com/dashboard/project/yaaqtogwzdfnhlbaefjf/auth/users');
        console.log('Find your user and manually confirm the email');
      } else if (error.message.includes('Invalid login credentials')) {
        console.log('\n⚠️  WRONG PASSWORD');
        console.log('Try again or reset your password');
      }
      
      return false;
    }

    console.log('✅ Sign In Successful!');
    console.log('User ID:', data.user?.id);
    console.log('Email:', data.user?.email);

    // Fetch profile
    console.log('\n📋 Fetching profile...');
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    if (profileError) {
      console.log('❌ Profile Fetch Failed:', profileError.message);
      
      // Try to create profile if it doesn't exist
      console.log('\n⏳ Creating profile...');
      const { data: newProfile, error: createError } = await supabase
        .from('profiles')
        .insert([
          {
            id: data.user.id,
            role: 'customer',
            full_name: 'Cherinet Woyesa',
            email: userEmail,
            city: 'Addis Ababa',
            region: 'Addis Ababa',
          },
        ])
        .select()
        .single();

      if (createError) {
        console.log('❌ Profile Creation Failed:', createError.message);
      } else {
        console.log('✅ Profile Created!');
        console.log('Profile:', newProfile);
      }
    } else {
      console.log('✅ Profile Found!');
      console.log('Name:', profile.full_name);
      console.log('Role:', profile.role);
      console.log('City:', profile.city);
      console.log('Member Since:', profile.created_at);
    }

    console.log('\n🎉 SUCCESS! Your account is working!');
    console.log('You can now use the app with:');
    console.log('Email:', userEmail);
    console.log('Password: (the one you just entered)');

    return true;
  } catch (error) {
    console.log('❌ Unexpected Error:', error.message);
    return false;
  }
}

async function main() {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║   SIGN IN TO YOUR ACCOUNT             ║');
  console.log('╚════════════════════════════════════════╝');
  console.log('\nEmail:', userEmail);
  
  const password = await askPassword();
  
  if (!password) {
    console.log('❌ Password is required');
    rl.close();
    return;
  }

  await signIn(password);
  rl.close();
}

main().catch(error => {
  console.log('\n❌ Fatal error:', error.message);
  rl.close();
  process.exit(1);
});
