/**
 * Run All Database Migrations
 * This script helps you run all required Supabase migrations
 */

const fs = require('fs');
const path = require('path');

console.log('='.repeat(60));
console.log('ETHIOZ RENTAL PLATFORM - DATABASE MIGRATIONS');
console.log('='.repeat(60));
console.log('');

// List all migrations
const migrations = [
  {
    file: '001_initial_schema.sql',
    description: 'Core database schema (profiles, equipment, bookings, payments, reviews, disputes)',
    status: 'REQUIRED',
  },
  {
    file: '002_rls_policies.sql',
    description: 'Row Level Security policies',
    status: 'OPTIONAL (if exists)',
  },
  {
    file: '003_auto_create_profile.sql',
    description: 'Auto-create profile trigger',
    status: 'OPTIONAL (if exists)',
  },
  {
    file: '004_remove_trigger_and_fix_rls.sql',
    description: 'RLS policy fixes',
    status: 'OPTIONAL (if exists)',
  },
  {
    file: '005_contracts_system.sql',
    description: 'Contracts management system',
    status: 'REQUIRED',
  },
  {
    file: '006_insurance_system.sql',
    description: 'Insurance policies and claims system',
    status: 'REQUIRED',
  },
  {
    file: '007_maintenance_performance_system.sql',
    description: 'Maintenance records and performance tracking',
    status: 'REQUIRED',
  },
  {
    file: '008_seed_data.sql',
    description: 'Sample data for testing (OPTIONAL)',
    status: 'OPTIONAL',
  },
];

console.log('📋 AVAILABLE MIGRATIONS:\n');
migrations.forEach((migration, index) => {
  const exists = fs.existsSync(path.join(__dirname, '..', 'supabase', 'migrations', migration.file));
  const statusIcon = exists ? '✅' : '❌';
  console.log(`${index + 1}. ${statusIcon} ${migration.file}`);
  console.log(`   ${migration.description}`);
  console.log(`   Status: ${migration.status}`);
  console.log('');
});

console.log('='.repeat(60));
console.log('HOW TO RUN MIGRATIONS:');
console.log('='.repeat(60));
console.log('');
console.log('Option 1: Using Supabase CLI (Recommended)');
console.log('-'.repeat(60));
console.log('1. Make sure Supabase CLI is installed:');
console.log('   npm install -g supabase');
console.log('');
console.log('2. Login to Supabase:');
console.log('   supabase login');
console.log('');
console.log('3. Link your project:');
console.log('   supabase link --project-ref YOUR_PROJECT_REF');
console.log('');
console.log('4. Run migrations:');
console.log('   supabase db push');
console.log('');
console.log('   OR run specific migration:');
console.log('   supabase migration up 001_initial_schema');
console.log('   supabase migration up 005_contracts_system');
console.log('   supabase migration up 006_insurance_system');
console.log('   supabase migration up 007_maintenance_performance_system');
console.log('');

console.log('Option 2: Using Supabase Dashboard');
console.log('-'.repeat(60));
console.log('1. Go to: https://app.supabase.com/project/YOUR_PROJECT/editor');
console.log('2. Click on "SQL Editor" in the left sidebar');
console.log('3. Click "New Query"');
console.log('4. Copy and paste the content of each migration file');
console.log('5. Click "Run" to execute');
console.log('');
console.log('Run in this order:');
console.log('   1. 001_initial_schema.sql');
console.log('   2. 005_contracts_system.sql');
console.log('   3. 006_insurance_system.sql');
console.log('   4. 007_maintenance_performance_system.sql');
console.log('   5. 008_seed_data.sql (OPTIONAL - for sample data)');
console.log('');

console.log('='.repeat(60));
console.log('VERIFICATION:');
console.log('='.repeat(60));
console.log('');
console.log('After running migrations, verify in Supabase Dashboard:');
console.log('1. Go to Table Editor');
console.log('2. Check that these tables exist:');
console.log('   - profiles');
console.log('   - equipment');
console.log('   - bookings');
console.log('   - payments');
console.log('   - reviews');
console.log('   - disputes');
console.log('   - notifications');
console.log('   - contracts');
console.log('   - insurance_policies');
console.log('   - insurance_claims');
console.log('   - maintenance_records');
console.log('   - performance_records');
console.log('');

console.log('='.repeat(60));
console.log('NOTES:');
console.log('='.repeat(60));
console.log('');
console.log('- Migration 001 must be run first (creates core schema)');
console.log('- Migrations 005, 006, 007 depend on 001');
console.log('- Migration 008 is optional (sample data for testing)');
console.log('- If you get errors about existing tables, they may already be created');
console.log('- Check Supabase logs for detailed error messages');
console.log('');

console.log('='.repeat(60));
console.log('READY TO MIGRATE!');
console.log('='.repeat(60));
