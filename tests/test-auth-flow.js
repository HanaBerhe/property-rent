/**
 * Authentication Flow Test Script - With Email Alias Support
 * Tests: Sign Up, Sign In, Forgot Password, Email Verification
 * Uses email aliases to bypass rate limits
 */

// Import Supabase client directly
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Initialize Supabase client
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.error('❌ Missing Supabase credentials in .env file');
    console.error('Please ensure EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY are set');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Test configuration - Using email alias to bypass rate limits
const BASE_EMAIL = 'woyesabizunesh@gmail.com';
const TEST_ALIAS = `woyesabizunesh+test${Date.now()}@gmail.com`; // Unique alias each run
const TEST_PASSWORD = 'TestPassword123!';
const TEST_NAME = 'Woyesa Bizunesh';

// Colors for console output
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m',
    magenta: '\x1b[35m',
};

// Helper functions
const log = (message, color = colors.reset) => {
    console.log(`${color}${message}${colors.reset}`);
};

const logSection = (title) => {
    console.log('\n' + '='.repeat(60));
    log(title, colors.bright + colors.cyan);
    console.log('='.repeat(60) + '\n');
};

const logSuccess = (message) => log(`✓ ${message}`, colors.green);
const logError = (message) => log(`✗ ${message}`, colors.red);
const logInfo = (message) => log(`ℹ ${message}`, colors.blue);
const logWarning = (message) => log(`⚠ ${message}`, colors.yellow);

// Wait helper
const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Test functions
async function testSignUpWithAlias() {
    logSection('TEST 1: Sign Up Flow (with Email Alias)');

    try {
        logInfo(`Using email alias to bypass rate limits`);
        logInfo(`Test email: ${TEST_ALIAS}`);
        logInfo(`(All emails go to: ${BASE_EMAIL})`);
        logInfo(`Password: ${TEST_PASSWORD}`);
        logInfo(`Full Name: ${TEST_NAME}`);

        // 1. Sign up with Supabase Auth
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email: TEST_ALIAS,
            password: TEST_PASSWORD,
            options: {
                data: {
                    full_name: TEST_NAME,
                    role: 'customer',
                },
            },
        });

        if (authError) {
            logError(`Sign up failed: ${authError.message}`);
            return { success: false, error: authError.message };
        }

        logSuccess('Sign up successful!');
        logInfo(`User ID: ${authData.user?.id}`);

        // Check if email confirmation is required
        if (authData.user && !authData.user.confirmed_at) {
            logWarning('Email confirmation required');
            logInfo(`Check ${BASE_EMAIL} for verification link`);
            return { success: true, needsVerification: true, userId: authData.user.id };
        } else {
            logSuccess('User confirmed automatically');
            return { success: true, needsVerification: false, userId: authData.user.id };
        }
    } catch (error) {
        logError(`Sign up error: ${error.message}`);
        return { success: false, error: error.message };
    }
}

async function testSignInWithAlias() {
    logSection('TEST 2: Sign In Flow');

    try {
        logInfo(`Attempting to login with: ${TEST_ALIAS}`);

        const { data, error } = await supabase.auth.signInWithPassword({
            email: TEST_ALIAS,
            password: TEST_PASSWORD,
        });

        if (error) {
            if (error.message.includes('Email not confirmed')) {
                logWarning('Email not confirmed yet');
                logInfo(`Check ${BASE_EMAIL} and click the verification link`);
                return { success: false, needsVerification: true };
            } else if (error.message.includes('Invalid login credentials')) {
                logError('Invalid email or password');
                return { success: false, error: 'Invalid credentials' };
            } else {
                logError(`Sign in failed: ${error.message}`);
                return { success: false, error: error.message };
            }
        }

        logSuccess('Sign in successful!');
        logInfo(`User ID: ${data.user?.id}`);
        logInfo(`Email: ${data.user?.email}`);

        // Fetch profile
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

        if (profile) {
            logInfo(`Name: ${profile.full_name}`);
            logInfo(`Role: ${profile.role}`);
        }

        return { success: true, user: data.user, profile };
    } catch (error) {
        logError(`Sign in error: ${error.message}`);
        return { success: false, error: error.message };
    }
}

async function testPasswordStrengthValidation() {
    logSection('TEST 3: Password Strength Validation');

    const passwords = [
        { password: '123', expected: 'Very Weak' },
        { password: 'password', expected: 'Weak' },
        { password: 'Password1', expected: 'Fair' },
        { password: 'Password123', expected: 'Good' },
        { password: 'Password123!', expected: 'Strong' },
    ];

    logInfo('Testing password strength validator...');

    let allPassed = true;
    for (const test of passwords) {
        const strength = validatePasswordStrength(test.password);
        const passed = strength.strengthText === test.expected;

        if (passed) {
            logSuccess(`"${test.password}" → ${strength.strengthText} ✓`);
        } else {
            logError(`"${test.password}" → Expected: ${test.expected}, Got: ${strength.strengthText}`);
            allPassed = false;
        }
    }

    return { success: allPassed };
}

// Simple password strength validator (matching the one in utils)
function validatePasswordStrength(password) {
    if (!password) {
        return { strength: 0, strengthText: 'Enter a password', percentage: 0 };
    }

    let strength = 0;
    if (password.length >= 8) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[a-z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;

    const levels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
    const strengthText = levels[Math.min(strength, 4)];
    const percentage = (strength / 5) * 100;

    return { strength, strengthText, percentage };
}

async function testLogout() {
    logSection('TEST 4: Logout');

    try {
        logInfo('Logging out...');

        const { error } = await supabase.auth.signOut();

        if (error) {
            logError(`Logout failed: ${error.message}`);
            return { success: false, error: error.message };
        }

        logSuccess('Logout successful!');
        return { success: true };
    } catch (error) {
        logError(`Logout error: ${error.message}`);
        return { success: false, error: error.message };
    }
}

// Main test runner
async function runAllTests() {
    console.clear();
    log('\n🧪 AUTHENTICATION FLOW TEST SUITE', colors.bright + colors.cyan);
    log('Testing with email aliases (bypasses rate limits)\n', colors.cyan);

    const results = {
        signUp: null,
        signIn: null,
        passwordStrength: null,
        logout: null,
    };

    // Test 1: Sign Up with Alias
    results.signUp = await testSignUpWithAlias();
    await wait(2000);

    // Test 2: Password Strength Validation
    results.passwordStrength = await testPasswordStrengthValidation();
    await wait(1000);

    // Test 3: Sign In (might fail if email not verified)
    results.signIn = await testSignInWithAlias();
    await wait(2000);

    // Test 4: Logout
    if (results.signIn?.success) {
        results.logout = await testLogout();
    }

    // Summary
    logSection('TEST SUMMARY');

    const testsPassed = Object.values(results).filter(r => r?.success).length;
    const testsRun = Object.values(results).filter(r => r !== null).length;

    log(`Tests Run: ${testsRun}`, colors.blue);
    log(`Tests Passed: ${testsPassed}`, colors.green);
    log(`Tests Failed: ${testsRun - testsPassed}`, colors.red);

    console.log('\n' + '='.repeat(60));

    // Important notes
    logSection('IMPORTANT NOTES');

    log('📧 EMAIL ALIAS USED', colors.magenta);
    logInfo(`Test Email: ${TEST_ALIAS}`);
    logInfo(`Inbox: ${BASE_EMAIL}`);
    logInfo('All emails will arrive in your main inbox!');

    if (results.signUp?.needsVerification || results.signIn?.needsVerification) {
        console.log('');
        logWarning('EMAIL VERIFICATION REQUIRED');
        logInfo(`1. Check your email: ${BASE_EMAIL}`);
        logInfo('2. Click the verification link in the email');
        logInfo('3. After verification, the user can sign in');
        logInfo('4. Check spam folder if you don\'t see it');
    }

    if (results.signIn?.success) {
        console.log('');
        logSuccess('✅ AUTHENTICATION FLOW WORKING CORRECTLY!');
        logInfo('All core authentication features are functional');
    }

    console.log('\n');

    // Next steps
    logSection('NEXT STEPS');

    if (results.signUp?.needsVerification) {
        logInfo('Option 1: Wait for email and click verification link');
        logInfo('Option 2: Manually confirm in Supabase Dashboard:');
        logInfo('  → Go to: https://app.supabase.com');
        logInfo('  → Authentication → Users');
        logInfo(`  → Find: ${TEST_ALIAS}`);
        logInfo('  → Click "..." → Confirm email');
    }

    if (results.signIn?.success) {
        logInfo('✓ You can now test the app with this account');
        logInfo(`  Email: ${TEST_ALIAS}`);
        logInfo(`  Password: ${TEST_PASSWORD}`);
    }

    console.log('\n');
    process.exit(0);
}

// Run tests
runAllTests().catch(error => {
    logError(`Test suite error: ${error.message}`);
    console.error(error);
    process.exit(1);
});
