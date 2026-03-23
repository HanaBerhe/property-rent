import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);

const testEmail = 'cherinetwoyesa55@gmail.com';
const testPassword = 'Test123456';

console.log('\n🔧 Creating Account\n');
console.log('Email:', testEmail);
console.log('Password:', testPassword);
console.log('\n');

// Sign up
const { data, error } = await supabase.auth.signUp({
  email: testEmail,
  password: testPassword,
  options: {
    data: {
      full_name: 'Cherinet Woyesa',
      role: 'customer',
    },
  },
});

if (error) {
  console.log('❌ Error:', error.message);
  
  if (error.message.includes('already registered')) {
    console.log('\n✅ Account already exists! You can sign in with:');
    console.log('   Email:', testEmail);
    console.log('   Password:', testPassword);
  }
} else {
  console.log('✅ Account created successfully!');
  console.log('\nYou can now sign in with:');
  console.log('   Email:', testEmail);
  console.log('   Password:', testPassword);
}

console.log('\n');
