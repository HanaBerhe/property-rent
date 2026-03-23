/**
 * Sign In Test Script
 * Tests ONLY Sign In and User Session (No emails sent)
 * Email: woyesabizunesh@gmail.com
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Initialize Supabase client
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.error('❌ Missing Supabase credentials in .env file');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const TEST_EMAIL = 'woyesabizunesh@gmail.com';
const TEST_PASSWORD = 'TestPassword123!';

// Colors for console output
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m',
};

const log = (message, color = colors.reset) => console.log(`${color}${message}${colors.reset}`);
const logSuccess = (message) => log(`✓ ${message}`, colors.green);
const logError = (message) => log(`✗ ${message}`, colors.red);
const logInfo = (message) => log(`ℹ ${message}`, colors.blue);
const logWarning = (message) => log(`⚠ ${message}`, colors.yellow);

async function testSignIn() {
    console.log('\n' + '='.repeat(60));
    log('TEST: Sign In Flow', colors.bright + colors.cyan);
    console.log('='.repeat(60) + '\n');

    try {
        logInfo(`Attempting to login with: ${TEST_EMAIL}`);

        const { data, error } = await supabase.auth.signInWithPassword({
            email: TEST_EMAIL,
            password: TEST_PASSWORD,
        });

        if (error) {
            if (error.message.includes('Email not confirmed')) {
                logWarning('❌ EMAIL STILL UNVERIFIED');
                logInfo('You need to manually verify the email in Supabase Dashboard.');
                logInfo('1. Go to Authentication -> Users');
                logInfo(`2. Find ${TEST_EMAIL}`);
                logInfo('3. Click "Confirm email"');
                return false;
            } else if (error.message.includes('Invalid login credentials')) {
                logError('❌ Invalid Credentials');
                return false;
            } else {
                logError(`❌ Sign in failed: ${error.message}`);
                return false;
            }
        }

        logSuccess('LOGIN SUCCESSFUL! 🎉');
        logInfo(`User ID: ${data.user?.id}`);
        logInfo(`Email: ${data.user?.email}`);
        logInfo('Session Token generated successfully');

        // Fetch profile to ensure database connection works too
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

        if (profile) {
            logSuccess('PROFILE LOADED SUCCESSFULLY');
            logInfo(`Full Name: ${profile.full_name}`);
            logInfo(`Role: ${profile.role}`);
        } else {
            logWarning('Profile could not be loaded (User exists but profile might be missing)');
            if (profileError) logInfo(`Profile Error: ${profileError.message}`);
        }

        return true;
    } catch (error) {
        logError(`Test error: ${error.message}`);
        return false;
    }
}

async function runTest() {
    console.clear();
    const success = await testSignIn();

    console.log('\n' + '='.repeat(60));
    if (success) {
        logSuccess('✅ AUTHENTICATION VERIFIED');
        console.log('You can now log in to the app normally.');
    } else {
        logError('🛑 VERIFICATION FAILED');
        console.log('Please check the errors above.');
    }
    console.log('=' + '='.repeat(59) + '\n');
}

runTest();
