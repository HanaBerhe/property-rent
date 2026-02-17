const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials in .env file');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
        persistSession: false
    }
});

async function testLogin() {
    // Get credentials from command line args
    const email = process.argv[2];
    const password = process.argv[3];

    if (!email || !password) {
        console.log('Usage: node scripts/test-login.js <email> <password>');
        return;
    }

    console.log(`Testing login for: ${email}`);

    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            console.error('Login Failed:', error.message);
            console.error('Error Details:', JSON.stringify(error, null, 2));
        } else {
            console.log('Login Successful!');
            console.log('User ID:', data.user.id);
            console.log('Email:', data.user.email);
            console.log('Role:', data.user.role);
        }
    } catch (err) {
        console.error('Unexpected error:', err);
    }
}

testLogin();
