import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);

async function createAdminUser() {
  console.log('\n🔧 Creating Admin User\n');

  const email = 'hanaberhe@gmail.com';
  const password = 'Admin123456';
  const fullName = 'Hana Berhe';

  try {
    // Step 1: Sign up the user
    console.log('📝 Creating auth user...');
    const { data: authData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    if (signUpError) {
      console.error('❌ Signup failed:', signUpError.message);
      return;
    }

    console.log('✅ Auth user created');
    console.log('User ID:', authData.user.id);

    // Step 2: Create profile with admin role
    console.log('\n📝 Creating admin profile...');
    
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .insert([
        {
          id: authData.user.id,
          role: 'admin',
          full_name: fullName,
          email: email,
          is_active: true,
        },
      ])
      .select()
      .single();

    if (profileError) {
      console.error('❌ Profile creation failed:', profileError.message);
      console.log('\n💡 Manual fix:');
      console.log('1. Go to Supabase Dashboard → Table Editor → profiles');
      console.log('2. Click "Insert row"');
      console.log('3. Fill in:');
      console.log(`   - id: ${authData.user.id}`);
      console.log('   - role: admin');
      console.log(`   - full_name: ${fullName}`);
      console.log(`   - email: ${email}`);
      console.log('   - is_active: true');
      return;
    }

    console.log('✅ Admin profile created successfully!');
    console.log('\n📋 Admin User Details:');
    console.log('━'.repeat(50));
    console.log(`Email:    ${email}`);
    console.log(`Password: ${password}`);
    console.log(`Role:     admin`);
    console.log(`Name:     ${fullName}`);
    console.log(`User ID:  ${authData.user.id}`);
    console.log('━'.repeat(50));
    console.log('\n✅ You can now login with these credentials!');
    console.log('\n📱 Admin Features Available:');
    console.log('   - Dashboard (Admin overview)');
    console.log('   - Properties (All properties)');
    console.log('   - Contracts (All contracts)');
    console.log('   - Insurance (All policies)');
    console.log('   - Disputes (Handle disputes)');
    console.log('   - Machinery (Equipment management)');
    console.log('   - Reports (Business analytics)');
    console.log('   - Users (User management)');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

createAdminUser();
