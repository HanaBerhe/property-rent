/**
 * Test the complete signup flow
 */

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: false,
  },
});

async function testSignUpFlow() {
  console.log('\n🧪 Testing Complete Sign Up Flow\n');
  console.log('═══════════════════════════════════════\n');

  const testEmail = `test${Date.now()}@ethiozrent.com`;
  const testPassword = 'Test123456!';
  const testName = 'Test User';

  console.log('1. Creating new user account...');
  console.log(`   Email: ${testEmail}`);
  console.log(`   Password: ${testPassword}`);

  try {
    // Step 1: Sign up
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: testEmail,
      password: testPassword,
      options: {
        data: {
          full_name: testName,
          role: 'customer',
        },
      },
    });

    if (authError) {
      console.log('   ❌ Sign up failed:', authError.message);
      return;
    }

    console.log('   ✅ User created!');
    console.log('   User ID:', authData.user.id);
    console.log('   Email confirmed:', authData.user.email_confirmed_at ? 'Yes' : 'No');

    // Step 2: Create profile (user should be authenticated now)
    console.log('\n2. Creating user profile...');

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .insert([
        {
          id: authData.user.id,
          role: 'customer',
          full_name: testName,
          email: testEmail,
        },
      ])
      .select()
      .single();

    if (profileError) {
      console.log('   ❌ Profile creation failed:', profileError.message);
      console.log('   Error details:', profileError);

      // Check if user is authenticated
      const { data: { session } } = await supabase.auth.getSession();
      console.log('\n   Session check:');
      console.log('   - Session exists:', session ? 'Yes' : 'No');
      console.log('   - User ID:', session?.user?.id || 'None');

      return;
    }

    console.log('   ✅ Profile created!');
    console.log('   Profile ID:', profile.id);
    console.log('   Name:', profile.full_name);
    console.log('   Role:', profile.role);

    // Step 3: Try to sign in
    console.log('\n3. Testing sign in with new account...');

    // Sign out first
    await supabase.auth.signOut();

    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email: testEmail,
      password: testPassword,
    });

    if (signInError) {
      console.log('   ❌ Sign in failed:', signInError.message);

      if (signInError.message.includes('Email not confirmed')) {
        console.log('\n   💡 Email confirmation is required!');
        console.log('   Solution: Disable email confirmation in Supabase Dashboard');
        console.log('   Go to: Authentication > Providers > Email');
        console.log('   Uncheck "Confirm email"');
      }

      return;
    }

    console.log('   ✅ Sign in successful!');
    console.log('   User ID:', signInData.user.id);

    // Step 4: Fetch profile
    console.log('\n4. Fetching user profile...');

    const { data: fetchedProfile, error: fetchError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', signInData.user.id)
      .single();

    if (fetchError) {
      console.log('   ❌ Profile fetch failed:', fetchError.message);
      return;
    }

    console.log('   ✅ Profile fetched!');
    console.log('   Name:', fetchedProfile.full_name);
    console.log('   Email:', fetchedProfile.email);
    console.log('   Role:', fetchedProfile.role);

    console.log('\n═══════════════════════════════════════');
    console.log('✅ ALL TESTS PASSED!');
    console.log('═══════════════════════════════════════\n');

    console.log('📋 Test Account Created:');
    console.log(`   Email: ${testEmail}`);
    console.log(`   Password: ${testPassword}`);
    console.log('\n   You can use these credentials to test the app!\n');

  } catch (error) {
    console.log('\n❌ Unexpected error:', error.message);
    console.log('Stack:', error.stack);
  }
}

testSignUpFlow();
