import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);

console.log('Testing with URL:', process.env.EXPO_PUBLIC_SUPABASE_URL);

const testEmail = `test${Date.now()}@test.com`;
const testPassword = 'Test123456!';

console.log('\nAttempting signup...');
console.log('Email:', testEmail);

const { data, error } = await supabase.auth.signUp({
  email: testEmail,
  password: testPassword,
  options: {
    data: {
      full_name: 'Test User',
      role: 'customer',
    },
  },
});

if (error) {
  console.log('❌ Error:', error.message);
  console.log('Error details:', error);
} else {
  console.log('✅ Success!');
  console.log('User ID:', data.user?.id);
  console.log('Email confirmed:', data.user?.email_confirmed_at ? 'Yes' : 'No');
  console.log('Session:', data.session ? 'Active' : 'None');
}
