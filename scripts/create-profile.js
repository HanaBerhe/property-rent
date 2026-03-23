import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);

const testEmail = 'cherinetwoyesa55@gmail.com';
const testPassword = 'Test123456';

console.log('\n🔧 Creating Profile\n');

// First, sign in to get the user ID
const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
  email: testEmail,
  password: testPassword,
});

if (authError) {
  console.log('❌ Login failed:', authError.message);
  process.exit(1);
}

console.log('✅ Logged in successfully');
console.log('User ID:', authData.user.id);

// Now create the profile
const { data: profile, error: profileError } = await supabase
  .from('profiles')
  .insert([
    {
      id: authData.user.id,
      role: 'customer',
      full_name: 'Cherinet Woyesa',
      email: testEmail,
    },
  ])
  .select()
  .single();

if (profileError) {
  console.log('❌ Profile creation failed:', profileError.message);
  console.log('Error code:', profileError.code);
  console.log('\nThis is likely an RLS policy issue.');
  console.log('The profile might already exist or RLS is blocking the insert.');
} else {
  console.log('✅ Profile created successfully!');
  console.log('Profile:', profile);
}

console.log('\n');
