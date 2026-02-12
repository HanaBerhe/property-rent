# 🗄️ Database Migration Guide

## Overview

This guide will help you run all required database migrations for the Ethioz Rental Platform.

---

## 📋 Required Migrations

### Core Migrations (MUST RUN)
1. **001_initial_schema.sql** - Core database schema
2. **005_contracts_system.sql** - Contracts management
3. **006_insurance_system.sql** - Insurance system
4. **007_maintenance_performance_system.sql** - Maintenance & performance tracking

### Optional Migrations
5. **008_seed_data.sql** - Sample data for testing (recommended for development)

---

## 🚀 Method 1: Using Supabase CLI (Recommended)

### Step 1: Install Supabase CLI
```bash
npm install -g supabase
```

### Step 2: Login to Supabase
```bash
supabase login
```

### Step 3: Link Your Project
```bash
supabase link --project-ref YOUR_PROJECT_REF
```

Find your project ref in your Supabase dashboard URL:
`https://app.supabase.com/project/YOUR_PROJECT_REF`

### Step 4: Run All Migrations
```bash
supabase db push
```

This will run all migrations in the `supabase/migrations` folder.

### Step 5: Verify
```bash
supabase db diff
```

---

## 🌐 Method 2: Using Supabase Dashboard

### Step 1: Open SQL Editor
1. Go to https://app.supabase.com
2. Select your project
3. Click "SQL Editor" in the left sidebar
4. Click "New Query"

### Step 2: Run Migrations in Order

#### Migration 1: Initial Schema
1. Open `supabase/migrations/001_initial_schema.sql`
2. Copy all content
3. Paste into SQL Editor
4. Click "Run"
5. Wait for success message

#### Migration 2: Contracts System
1. Open `supabase/migrations/005_contracts_system.sql`
2. Copy all content
3. Paste into SQL Editor
4. Click "Run"
5. Wait for success message

#### Migration 3: Insurance System
1. Open `supabase/migrations/006_insurance_system.sql`
2. Copy all content
3. Paste into SQL Editor
4. Click "Run"
5. Wait for success message

#### Migration 4: Maintenance & Performance
1. Open `supabase/migrations/007_maintenance_performance_system.sql`
2. Copy all content
3. Paste into SQL Editor
4. Click "Run"
5. Wait for success message

#### Migration 5: Seed Data (Optional)
1. Open `supabase/migrations/008_seed_data.sql`
2. Copy all content
3. Paste into SQL Editor
4. Click "Run"
5. Wait for success message

---

## ✅ Verification

### Check Tables Created

Go to **Table Editor** in Supabase Dashboard and verify these tables exist:

**Core Tables:**
- ✅ profiles
- ✅ equipment
- ✅ bookings
- ✅ payments
- ✅ reviews
- ✅ disputes
- ✅ notifications
- ✅ corporate_accounts
- ✅ audit_logs

**New Tables:**
- ✅ contracts
- ✅ insurance_policies
- ✅ insurance_claims
- ✅ maintenance_records
- ✅ performance_records

### Check RLS Policies

1. Go to **Authentication** → **Policies**
2. Verify policies exist for each table
3. Check that policies are enabled

### Test Data (if you ran 008_seed_data.sql)

1. Go to **Table Editor**
2. Click on `equipment` table
3. You should see sample equipment records
4. Check `contracts`, `insurance_policies`, `maintenance_records`, `performance_records` tables

---

## 🔧 Troubleshooting

### Error: "relation already exists"
**Solution:** The table is already created. You can skip this migration or drop the table first.

### Error: "permission denied"
**Solution:** Make sure you're logged in as the project owner or have sufficient permissions.

### Error: "syntax error"
**Solution:** Make sure you copied the entire SQL file content without any truncation.

### Error: "foreign key constraint"
**Solution:** Run migrations in order. Migration 001 must be run before 005, 006, 007.

---

## 📊 Migration Status Checker

Run this script to check migration status:

```bash
node scripts/run-all-migrations.js
```

This will show you:
- Which migrations exist
- Which migrations are required
- How to run them
- Verification steps

---

## 🎯 Quick Start Commands

### For Development (with sample data):
```bash
# Using Supabase CLI
supabase db push

# This runs all migrations including seed data
```

### For Production (without sample data):
```bash
# Run migrations manually excluding 008_seed_data.sql
# Or delete 008_seed_data.sql before running:
supabase db push
```

---

## 📝 Migration Details

### 001_initial_schema.sql
- Creates core tables
- Sets up PostGIS for location features
- Creates custom types (enums)
- Sets up triggers and functions
- Enables RLS

### 005_contracts_system.sql
- Creates `contracts` table
- Adds contract lifecycle management
- Sets up RLS policies for contracts
- Adds lessor/lessee relationships

### 006_insurance_system.sql
- Creates `insurance_policies` table
- Creates `insurance_claims` table
- Adds coverage tracking
- Sets up RLS policies

### 007_maintenance_performance_system.sql
- Creates `maintenance_records` table
- Creates `performance_records` table
- Adds equipment tracking
- Sets up RLS policies
- Enables performance analytics

### 008_seed_data.sql (Optional)
- Adds sample equipment
- Adds sample contracts
- Adds sample insurance policies
- Adds sample maintenance records
- Adds sample performance data

---

## ✨ After Migration

Once all migrations are complete:

1. ✅ All database tables are created
2. ✅ RLS policies are in place
3. ✅ All 38 screens can access their data
4. ✅ App is ready to use

### Test Your App

1. Start your app: `npm start`
2. Login with your test account
3. Navigate through all screens
4. Verify data loads correctly
5. Test creating new records

---

## 🆘 Need Help?

If you encounter issues:

1. Check Supabase logs in Dashboard → Logs
2. Verify your `.env` file has correct Supabase credentials
3. Make sure your Supabase project is active
4. Check that you have sufficient database storage

---

**Status**: Ready to migrate! 🚀

Run the migrations and your app will be fully functional with all 38 screens connected to the database.
