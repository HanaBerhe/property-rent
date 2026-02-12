import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);

const testEmail = 'cherinetwoyesa55@gmail.com';
const testPassword = 'Test123456';

console.log('\n🔐 Testing Login\n');
console.log('Email:', testEmail);
console.log('Password:', testPassword);
console.log('\n');

// Try to sign in
const { data, error } = await supabase.auth.signInWithPassword({
  email: testEmail,
  password: testPassword,
});

if (error) {
  console.log('❌ Login Failed:', error.message);
  console.log('Error code:', error.code);
  
  if (error.message.includes('Email not confirmed')) {
    console.log('\n⚠️  EMAIL CONFIRMATION IS REQUIRED!');
    console.log('\nTo fix this:');
    console.log('1. Go to: https://supabase.com/dashboard/project/yaaqtogwzdfnhlbaefjf/auth/providers');
    console.log('2. Click on "Email"');
    console.log('3. UNCHECK "Confirm email"');
    console.log('4. Click Save');
    console.log('5. Try signing in again');
  } else if (error.message.includes('Invalid')) {
    console.log('\n⚠️  The account might not exist or password is wrong');
    console.log('\nCheck Supabase Dashboard:');
    console.log('https://supabase.com/dashboard/project/yaaqtogwzdfnhlbaefjf/auth/users');
  }
} else {
  console.log('✅ Login Successful!');
  console.log('User ID:', data.user.id);
  console.log('Email:', data.user.email);
  console.log('Email confirmed:', data.user.email_confirmed_at ? 'Yes' : 'No');
}

console.log('\n');
