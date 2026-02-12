/**
 * Diagnose Authentication Issues
 */

import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

console.log('\n🔍 AUTHENTICATION DIAGNOSTICS\n');
console.log('═══════════════════════════════════════\n');

console.log('1. Environment Variables:');
console.log('   SUPABASE_URL:', SUPABASE_URL || '❌ NOT SET');
console.log('   SUPABASE_KEY:', SUPABASE_ANON_KEY ? '✅ SET (' + SUPABASE_ANON_KEY.substring(0, 20) + '...)' : '❌ NOT SET');

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.log('\n❌ Missing environment variables!');
  console.log('Please check your .env file\n');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function checkExistingUsers() {
  console.log('\n2. Checking Existing Users:');
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, role, created_at')
      .limit(10);

    if (error) {
      console.log('   ❌ Error:', error.message);
      return [];
    }

    if (!data || data.length === 0) {
      console.log('   ℹ️  No users found in database');
      return [];
    }

    console.log(`   ✅ Found ${data.length} user(s):\n`);
    data.forEach((user, index) => {
      console.log(`   User ${index + 1}:`);
      console.log(`     ID: ${user.id}`);
      console.log(`     Email: ${user.email || 'N/A'}`);
      console.log(`     Name: ${user.full_name || 'N/A'}`);
      console.log(`     Role: ${user.role}`);
      console.log(`     Created: ${user.created_at}`);
      console.log('');
    });

    return data;
  } catch (error) {
    console.log('   ❌ Exception:', error.message);
    return [];
  }
}

async function testAuthConfig() {
  console.log('\n3. Testing Auth Configuration:');
  try {
    // Try to get session (should be null for new connection)
    const { data: { session }, error } = await supabase.auth.getSession();

    if (error) {
      console.log('   ❌ Auth Error:', error.message);
      return false;
    }

    console.log('   ✅ Auth client initialized');
    console.log('   Session:', session ? 'Active' : 'None (expected)');
    return true;
  } catch (error) {
    console.log('   ❌ Exception:', error.message);
    return false;
  }
}

async function testSignInWithExistingUser(email, password) {
  console.log('\n4. Testing Sign In with Existing User:');
  console.log(`   Email: ${email}`);

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.log('   ❌ Sign In Failed:', error.message);

      // Provide specific guidance based on error
      if (error.message.includes('Invalid login credentials')) {
        console.log('\n   💡 Possible reasons:');
        console.log('      - Wrong password');
        console.log('      - Email not confirmed (check Supabase Auth settings)');
        console.log('      - User doesn\'t exist in auth.users table');
      } else if (error.message.includes('Email not confirmed')) {
        console.log('\n   💡 Solution:');
        console.log('      Go to Supabase Dashboard > Authentication > Providers');
        console.log('      Disable "Confirm email" for testing');
      }

      return false;
    }

    console.log('   ✅ Sign In Successful!');
    console.log('   User ID:', data.user?.id);
    console.log('   Email:', data.user?.email);

    // Fetch profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    if (profileError) {
      console.log('   ⚠️  Profile not found:', profileError.message);
    } else {
      console.log('   ✅ Profile found:');
      console.log('      Name:', profile.full_name);
      console.log('      Role:', profile.role);
    }

    return true;
  } catch (error) {
    console.log('   ❌ Exception:', error.message);
    return false;
  }
}

async function testSignUp() {
  console.log('\n5. Testing New User Sign Up:');

  const testEmail = `test${Date.now()}@ethiozrent.com`;
  const testPassword = 'Test123456!';
  const testName = 'Test User';

  console.log(`   Email: ${testEmail}`);
  console.log(`   Password: ${testPassword}`);

  try {
    const { data, error } = await supabase.auth.signUp({
      email: testEmail,
      password: testPassword,
      options: {
        data: {
          full_name: testName,
          role: 'customer',
        },
      },
    });

    if (error) {
      console.log('   ❌ Sign Up Failed:', error.message);
      return false;
    }

    console.log('   ✅ Sign Up Successful!');
    console.log('   User ID:', data.user?.id);

    // Create profile
    if (data.user) {
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .insert([
          {
            id: data.user.id,
            role: 'customer',
            full_name: testName,
            email: testEmail,
          },
        ])
        .select()
        .single();

      if (profileError) {
        console.log('   ⚠️  Profile creation failed:', profileError.message);
      } else {
        console.log('   ✅ Profile created!');
      }
    }

    return true;
  } catch (error) {
    console.log('   ❌ Exception:', error.message);
    return false;
  }
}

async function runDiagnostics() {
  const users = await checkExistingUsers();
  const authOk = await testAuthConfig();

  if (!authOk) {
    console.log('\n❌ Auth configuration failed. Cannot proceed.\n');
    return;
  }

  // If there are existing users, try to sign in with the first one
  if (users.length > 0 && users[0].email) {
    console.log('\n📝 To test sign in with existing user, you need the password.');
    console.log('   If you know the password, you can test manually in the app.');
    console.log('   Common test passwords: Test123456!, password123, admin123\n');
  }

  // Test sign up
  await testSignUp();

  console.log('\n═══════════════════════════════════════');
  console.log('DIAGNOSTICS COMPLETE');
  console.log('═══════════════════════════════════════\n');

  console.log('📋 RECOMMENDATIONS:\n');

  if (users.length === 0) {
    console.log('1. No users found. Create a new account through the app.');
  } else {
    console.log('1. Users exist in database. Try signing in with:');
    users.forEach((user, index) => {
      if (user.email) {
        console.log(`   - ${user.email} (password: ask admin or reset)`);
      }
    });
  }

  console.log('\n2. Check Supabase Auth Settings:');
  console.log('   - Go to: https://supabase.com/dashboard');
  console.log('   - Authentication > Providers > Email');
  console.log('   - For testing: DISABLE "Confirm email"');
  console.log('   - For production: ENABLE "Confirm email"');

  console.log('\n3. Common Issues:');
  console.log('   - "Invalid login credentials" = wrong password or email not confirmed');
  console.log('   - "Email not confirmed" = check email or disable confirmation');
  console.log('   - Network errors = check firewall/proxy settings\n');
}

runDiagnostics().catch(error => {
  console.log('\n❌ Fatal error:', error);
  console.log('Stack:', error.stack);
  process.exit(1);
});
