/**
 * Pre-flight Check Script
 * Verifies all files and dependencies are in place before testing
 */

const fs = require('fs');
const path = require('path');

console.log('\n🔍 VERIFYING BACKEND SETUP...\n');

let errors = 0;
let warnings = 0;

// Check if file exists
function checkFile(filePath, description) {
  const fullPath = path.join(process.cwd(), filePath);
  if (fs.existsSync(fullPath)) {
    console.log(`✅ ${description}: ${filePath}`);
    return true;
  } else {
    console.log(`❌ ${description} MISSING: ${filePath}`);
    errors++;
    return false;
  }
}

// Check if directory exists
function checkDirectory(dirPath, description) {
  const fullPath = path.join(process.cwd(), dirPath);
  if (fs.existsSync(fullPath) && fs.statSync(fullPath).isDirectory()) {
    const files = fs.readdirSync(fullPath);
    console.log(`✅ ${description}: ${dirPath} (${files.length} files)`);
    return true;
  } else {
    console.log(`❌ ${description} MISSING: ${dirPath}`);
    errors++;
    return false;
  }
}

// Check environment variables
function checkEnvFile() {
  const envPath = path.join(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    
    if (content.includes('YOUR_SUPABASE_URL_HERE')) {
      console.log('⚠️  .env file exists but needs Supabase credentials');
      warnings++;
      return false;
    } else {
      console.log('✅ .env file configured with credentials');
      return true;
    }
  } else {
    console.log('❌ .env file MISSING');
    errors++;
    return false;
  }
}

console.log('='.repeat(60));
console.log('1. CHECKING DATABASE MIGRATIONS');
console.log('='.repeat(60));
checkFile('supabase/migrations/001_initial_schema.sql', 'Schema Migration');
checkFile('supabase/migrations/002_row_level_security.sql', 'Security Migration');
checkFile('supabase/migrations/003_seed_data.sql', 'Seed Data Migration');

console.log('\n' + '='.repeat(60));
console.log('2. CHECKING API SERVICES');
console.log('='.repeat(60));
checkFile('src/api/supabase/client.js', 'Supabase Client');
checkFile('src/api/supabase/auth.service.js', 'Auth Service');
checkFile('src/api/supabase/equipment.service.js', 'Equipment Service');
checkFile('src/api/supabase/booking.service.js', 'Booking Service');
checkFile('src/api/index.js', 'API Index');

console.log('\n' + '='.repeat(60));
console.log('3. CHECKING REACT HOOKS');
console.log('='.repeat(60));
checkFile('src/hooks/useEquipment.js', 'Equipment Hook');
checkFile('src/hooks/useBooking.js', 'Booking Hook');

console.log('\n' + '='.repeat(60));
console.log('4. CHECKING UTILITIES');
console.log('='.repeat(60));
checkFile('src/utils/communication.js', 'Communication Utils');
checkFile('src/utils/networkOptimization.js', 'Network Optimization');

console.log('\n' + '='.repeat(60));
console.log('5. CHECKING CONSTANTS');
console.log('='.repeat(60));
checkFile('src/constants/categories.js', 'Categories');
checkFile('src/constants/roles.js', 'Roles');
checkFile('src/constants/status.js', 'Status');
checkFile('src/constants/index.js', 'Constants Index');

console.log('\n' + '='.repeat(60));
console.log('6. CHECKING CONFIGURATION');
console.log('='.repeat(60));
const envConfigured = checkEnvFile();
checkFile('.env.example', 'Environment Template');

console.log('\n' + '='.repeat(60));
console.log('7. CHECKING SCREENS');
console.log('='.repeat(60));
checkFile('src/screens/LoginScreen.js', 'Login Screen');
checkFile('src/screens/main/PropertiesScreen.js', 'Properties Screen');
checkFile('src/screens/main/PropertyDetailsScreen.js', 'Property Details Screen');
checkFile('src/screens/main/BookingsScreen.js', 'Bookings Screen');

console.log('\n' + '='.repeat(60));
console.log('8. CHECKING DEPENDENCIES');
console.log('='.repeat(60));

const packageJson = require('../package.json');
const requiredDeps = {
  '@supabase/supabase-js': 'Supabase Client',
  'react-native-url-polyfill': 'URL Polyfill',
  '@react-native-community/netinfo': 'Network Info',
  '@react-native-async-storage/async-storage': 'Async Storage',
};

Object.entries(requiredDeps).forEach(([dep, description]) => {
  if (packageJson.dependencies[dep]) {
    console.log(`✅ ${description}: ${dep}@${packageJson.dependencies[dep]}`);
  } else {
    console.log(`❌ ${description} MISSING: ${dep}`);
    errors++;
  }
});

console.log('\n' + '='.repeat(60));
console.log('VERIFICATION SUMMARY');
console.log('='.repeat(60));

if (errors === 0 && warnings === 0) {
  console.log('✅ ALL CHECKS PASSED!');
  console.log('\n📋 Next Steps:');
  console.log('   1. Set up Supabase project at https://supabase.com');
  console.log('   2. Update .env file with your credentials');
  console.log('   3. Run migrations in Supabase SQL Editor');
  console.log('   4. Run: node scripts/test-cherinet-backend.js');
} else if (errors === 0 && warnings > 0) {
  console.log(`⚠️  ${warnings} WARNING(S) - Setup incomplete`);
  console.log('\n📋 Action Required:');
  if (!envConfigured) {
    console.log('   1. Set up Supabase project at https://supabase.com');
    console.log('   2. Update .env file with your credentials');
    console.log('   3. Run migrations in Supabase SQL Editor');
    console.log('   4. Run this script again to verify');
  }
} else {
  console.log(`❌ ${errors} ERROR(S) FOUND - Setup incomplete`);
  console.log('\n📋 Action Required:');
  console.log('   Fix the missing files/dependencies above');
  console.log('   Then run this script again');
}

console.log('\n');

process.exit(errors > 0 ? 1 : 0);
