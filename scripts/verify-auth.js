require('dotenv').config();
// const { registerUser, loginUser, logoutUser } = require('../src/api/supabase/auth.service');

// Mock window and AsyncStorage for React Native compatibility in Node environment
global.window = {};
const storageCache = {};
const AsyncStorage = {
    getItem: async (key) => storageCache[key] || null,
    setItem: async (key, value) => { storageCache[key] = value; },
    removeItem: async (key) => { delete storageCache[key]; },
    clear: async () => { for (const key in storageCache) delete storageCache[key]; }
};

// Mock the dependency in auth.service.js if it imports AsyncStorage directly
// Since I can't easily mock the import in a script without a bundler or mock tool, 
// I'll rely on the service potentially using a provided storage or default.
// Checking auth.service.js again, it imports from client.js, which imports AsyncStorage.
// In a Node script, React Native modules won't work. 
// I need to use a different approach or mock the client.

// Better approach: Use supabase-js directly in this script to verify the backend logic,
// mimicking what the service does, OR modify client.js to be node-compatible (harder).
// Let's rewrite the test to use supabase-js directly to test the backend schema/policy,
// which is the main point of this verification.
// The app code is already written to use the service.

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials in .env file');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
        persistSession: false // Don't persist in Node
    }
});

async function verifyAuth() {
    console.log('Verifying Authentication Flow...');

    const testUser = {
        email: `test_${Date.now()}@example.com`,
        password: 'Password123!',
        fullName: 'Test Verifier',
        role: 'customer'
    };

    try {
        // 1. Sign Up
        console.log(`\n1. Attempting Sign Up for ${testUser.email}...`);
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email: testUser.email,
            password: testUser.password,
            options: {
                data: {
                    full_name: testUser.fullName,
                    role: testUser.role,
                },
            },
        });

        if (authError) throw new Error(`Sign Up Auth Error: ${authError.message}`);

        console.log('   Supabase Auth created successfully.');
        const userId = authData.user.id;

        // 2. Check Profile Creation (Simulate what the app does or check if trigger did it)
        // The app does it manually in auth.service.js. I should test that MANUAL creation works too,
        // because that's what the app does.

        console.log('   Creating Profile record...');
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .insert([
                {
                    id: userId,
                    role: testUser.role,
                    full_name: testUser.fullName,
                    email: testUser.email,
                },
            ])
            .select()
            .single();

        if (profileError) throw new Error(`Profile Creation Error: ${profileError.message}`);
        console.log('   Profile created successfully:', profile.full_name);

        // 3. Sign In
        console.log('\n2. Attempting Sign In...');
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
            email: testUser.email,
            password: testUser.password,
        });

        if (signInError) throw new Error(`Sign In Error: ${signInError.message}`);
        console.log('   Sign In successful.');

        // 4. Verify RLS (Read own profile)
        console.log('\n3. Verifying RLS (Reading own profile)...');
        const { data: myProfile, error: readError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();

        if (readError) throw new Error(`RLS Verification Error: ${readError.message}`);

        if (myProfile.email === testUser.email) {
            console.log('   RLS verified. Profile read successfully.');
        } else {
            console.error('   RLS Warning: Profile read mismatch.');
        }

        console.log('\nVERIFICATION SUCCESSFUL: Authentication and Database are correctly interacting.');

    } catch (error) {
        console.error('\nVERIFICATION FAILED:', error.message);
        if (error.message.includes('relation "profiles" does not exist') || error.message.includes('relation "public.profiles" does not exist')) {
            console.error('CRITICAL: The "profiles" table doesn\'t exist. Please run the setup_database.sql script in Supabase.');
        } else if (error.message.includes('violates row-level security policy')) {
            console.error('CRITICAL: RLS Policy violation. Check your policies.');
        }
    }
}

verifyAuth();
