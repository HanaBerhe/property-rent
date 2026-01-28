/**
 * Reset or Create Account for Cherinet
 * This will help you either reset password or create a new account
 */

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const userEmail = 'cherinetwoyesa55@gmail.com';
const newPassword = 'Cherinet2026!'; // New password to use

console.log('\n╔════════════════════════════════════════╗');
console.log('║   ACCOUNT RECOVERY OPTIONS            ║');
console.log('╚════════════════════════════════════════╝');

console.log('\nYour email:', userEmail);
console.log('New password:', newPassword);

console.log('\n📋 OPTIONS:');
console.log('1. Send password reset email');
console.log('2. Try to create new account (if old one doesn\'t work)');
console.log('3. Manual fix in Supabase Dashboard');

console.log('\n' + '='.repeat(50));
console.log('OPTION 1: Send Password Reset Email');
console.log('='.repeat(50));

async function sendPasswordReset() {
  try {
    const { data, error } = await supabase.auth.resetPasswordForEmail(userEmail, {
      redirectTo: 'http://localhost:8081',
    });

    if (error) {
      console.log('❌ Failed:', error.message);
      return false;
    }

    console.log('✅ Password reset email sent!');
    console.log('Check your email:', userEmail);
    console.log('Click the link to reset your password');
    return true;
  } catch (error) {
    console.log('❌ Error:', error.message);
    return false;
  }
}

console.log('\n⏳ Sending password reset email...');
await sendPasswordReset();

console.log('\n' + '='.repeat(50));
console.log('OPTION 2: Create Fresh Account');
console.log('='.repeat(50));

async function createFreshAccount() {
  console.log('\n⏳ Attempting to create new account...');
  
  try {
    const { data, error } = await supabase.auth.signUp({
      email: userEmail,
      password: newPassword,
      options: {
        data: {
          full_name: 'Cherinet Woyesa',
          role: 'customer',
        },
      },
    });

    if (error) {
      if (error.message.includes('already registered')) {
        console.log('⚠️  Account already exists');
        console.log('Use Option 1 (password reset) instead');
        return false;
      }
      console.log('❌ Failed:', error.message);
      return false;
    }

    console.log('✅ Account created!');
    console.log('User ID:', data.user?.id);
    
    // Create profile
    if (data.user) {
      console.log('\n⏳ Creating profile...');
      const { data: profile, error: profileError } = await supabase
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

      if (profileError) {
        console.log('❌ Profile creation failed:', profileError.message);
      } else {
        console.log('✅ Profile created!');
      }
    }

    if (!data.user?.email_confirmed_at) {
      console.log('\n⚠️  Email confirmation required');
      console.log('Check your email:', userEmail);
    }

    return true;
  } catch (error) {
    console.log('❌ Error:', error.message);
    return false;
  }
}

await createFreshAccount();

console.log('\n' + '='.repeat(50));
console.log('OPTION 3: Manual Fix in Dashboard');
console.log('='.repeat(50));

console.log('\n📝 Steps to manually fix in Supabase Dashboard:');
console.log('1. Go to: https://supabase.com/dashboard/project/yaaqtogwzdfnhlbaefjf/auth/users');
console.log('2. Find user:', userEmail);
console.log('3. Click on the user');
console.log('4. Options:');
console.log('   - Delete the user (then create new account)');
console.log('   - Manually confirm email');
console.log('   - Send password reset email');

console.log('\n' + '='.repeat(50));
console.log('RECOMMENDED NEXT STEPS');
console.log('='.repeat(50));

console.log('\n1. Check your email for password reset link');
console.log('2. OR go to Supabase Dashboard and delete old user');
console.log('3. Then run this script again to create fresh account');
console.log('4. OR disable email confirmation in Supabase:');
console.log('   Authentication > Providers > Email > Uncheck "Confirm email"');

console.log('\n✅ After fixing, use these credentials:');
console.log('Email:', userEmail);
console.log('Password:', newPassword);
