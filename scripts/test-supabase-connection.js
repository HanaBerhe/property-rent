
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials in .env file');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
    console.log('Testing Supabase connection...');
    console.log('URL:', supabaseUrl);

    try {
        // Try to select from profiles table to check connection and table existence
        const { data, error } = await supabase.from('profiles').select('count').limit(1);

        if (error) {
            console.error('Connection failed or table "profiles" missing:', error.message);
        } else {
            console.log('Connection successful! "profiles" table exists.');
        }

        // Try to sign up a dummy user to check auth config (optional, might pollute auth)
        // For now, just checking connection is enough.

    } catch (err) {
        console.error('Unexpected error:', err);
    }
}

testConnection();
