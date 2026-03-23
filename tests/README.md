# Ethioz Rental Platform - API Tests

Automated test suite for testing all backend APIs and services.

## Prerequisites

1. **Supabase Project Setup**
   - Create a Supabase project at https://supabase.com
   - Get your Project URL and Anon Key from Settings > API
   - Update `.env` file with your credentials

2. **Database Migrations**
   - Run all 5 migrations in Supabase SQL Editor (in order):
     - `supabase/migrations/001_initial_schema.sql`
     - `supabase/migrations/002_row_level_security.sql`
     - `supabase/migrations/003_seed_data.sql` (optional)
     - `supabase/migrations/004_fix_phone_nullable.sql`
     - `supabase/migrations/005_add_commission_and_terms.sql`

3. **Install Dependencies**
   ```bash
   npm install
   ```

## Running Tests

### Run All Tests
```bash
npm test
```

### What Gets Tested

The test suite covers:

1. **Authentication** (5 tests)
   - ✅ Register Customer
   - ✅ Register Vendor
   - ✅ Login Customer
   - ✅ Get Current User
   - ✅ Profile Auto-Creation

2. **Equipment Management** (6 tests)
   - ✅ Create Equipment
   - ✅ Get All Equipment
   - ✅ Get Equipment by ID
   - ✅ Search by City
   - ✅ Filter by Price Range
   - ✅ Update Equipment

3. **Booking Flow** (4 tests)
   - ✅ Create Booking
   - ✅ Get Customer Bookings
   - ✅ Vendor Approve Booking
   - ✅ Check Availability

4. **Payment Processing** (3 tests)
   - ✅ Create Payment
   - ✅ Get Customer Payments
   - ✅ Get Vendor Payments

5. **Reviews** (3 tests)
   - ✅ Create Review
   - ✅ Get Equipment Reviews
   - ✅ Get Vendor Reviews

6. **Notifications** (2 tests)
   - ✅ Create Notification
   - ✅ Get User Notifications

7. **Admin Functions** (3 tests)
   - ✅ Get All Users
   - ✅ Get Pending Equipment
   - ✅ Get All Bookings

**Total: 26 automated tests**

## Test Output

The test will show:
- ✅ Green checkmarks for passing tests
- ❌ Red X marks for failing tests
- Detailed error messages for failures
- Summary with pass/fail counts

Example output:
```
🚀 Starting Ethioz Rental Platform API Tests

============================================================
  TEST 1: AUTHENTICATION
============================================================

✅ PASS: Register Customer
   User ID: 123e4567-e89b-12d3-a456-426614174000
✅ PASS: Register Vendor
   User ID: 123e4567-e89b-12d3-a456-426614174001
✅ PASS: Login Customer
   Session created
...

============================================================
  TEST SUMMARY
============================================================

Total Tests: 26
✅ Passed: 26
❌ Failed: 0
Success Rate: 100.0%

🎉 ALL TESTS PASSED! Your backend is working perfectly!
```

## Troubleshooting

### Error: "Missing Supabase credentials"
- Make sure `.env` file exists in project root
- Check that `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` are set

### Error: "relation does not exist"
- You haven't run the database migrations
- Go to Supabase Dashboard > SQL Editor
- Run all 5 migration files in order

### Error: "JWT expired" or "Invalid token"
- This is normal - tests create fresh users each time
- Just run the tests again

### Error: "permission denied" or "RLS policy violation"
- Make sure you ran migration 002 (Row Level Security)
- Check that RLS policies are enabled in Supabase

### Tests are slow
- Normal - each test waits 1 second between operations
- This prevents rate limiting and ensures data consistency

## Test Data

The tests create:
- 2 test users (customer + vendor)
- 1 equipment listing
- 1 booking
- 1 payment
- 1 review
- 1 notification

All test data uses unique timestamps to avoid conflicts.

## Cleanup

Test data remains in your database. To clean up:

```sql
-- Delete test users (run in Supabase SQL Editor)
DELETE FROM profiles WHERE email LIKE '%@test.com';
```

This will cascade delete all related data (equipment, bookings, etc.)

## Next Steps

After all tests pass:
1. ✅ Backend is fully functional
2. ✅ Ready for frontend integration
3. ✅ Can start building React Native screens
4. ✅ Can deploy to production

## Support

If tests fail:
1. Check the error message
2. Verify database migrations are run
3. Check Supabase credentials in `.env`
4. Review the test output for specific failures
