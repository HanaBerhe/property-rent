import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);

console.log('\n📋 Checking User Status\n');

// Try to get all users from profiles table
const { data: profiles, error: profileError } = await supabase
  .from('profiles')
  .select('*')
  .limit(10);

if (profileError) {
  console.log('❌ Error fetching profiles:', profileError.message);
} else {
  console.log(`Found ${profiles.length} profile(s):\n`);
  profiles.forEach((profile, i) => {
    console.log(`${i + 1}. ${profile.email || 'No email'}`);
    console.log(`   ID: ${profile.id}`);
    console.log(`   Name: ${profile.full_name}`);
    console.log(`   Role: ${profile.role}`);
    console.log('');
  });
}

console.log('\n💡 To fix the login issue:');
console.log('1. Go to: https://supabase.com/dashboard/project/yaaqtogwzdfnhlbaefjf/auth/users');
console.log('2. Find user: cherinetwoyesa55@gmail.com');
console.log('3. Click the three dots (...) next to the user');
console.log('4. Click "Delete user"');
console.log('5. Run: node scripts/create-test-account.js');
console.log('6. Try signing in again\n');
