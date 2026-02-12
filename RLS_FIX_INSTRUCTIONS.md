# RLS Fix Instructions - URGENT

## Problem
The RLS (Row Level Security) policies on the `profiles` table are causing infinite recursion, which breaks login functionality.

## Emergency Fix (Run This First)

1. Go to your Supabase Dashboard: https://yaaqtogwzdfnhlbaefjf.supabase.co
2. Click on "SQL Editor" in the left sidebar
3. Click "New Query"
4. Copy and paste the contents of `supabase/migrations/010_emergency_fix_rls.sql`
5. Click "Run" to execute

This will:
- Remove all problematic RLS policies
- Temporarily disable RLS on the profiles table
- Allow login to work again

## Test Login After Emergency Fix

Try logging in with both accounts:
- Admin: hanaberhe@gmail.com / Admin123456
- Customer: cherinetwoyesa55@gmail.com / Test123456

Both should work now.

## Apply Proper RLS Policies (Run After Login Works)

1. In Supabase SQL Editor, create a new query
2. Copy and paste the contents of `supabase/migrations/011_proper_rls_policies.sql`
3. Click "Run" to execute

This will:
- Re-enable RLS with proper non-recursive policies
- Use JWT claims instead of querying profiles table
- Allow users to view/update their own profiles only

## For Admin Operations

Admin operations (viewing all users, changing roles, blocking users) will work through the app because:
- The UserManagementScreen uses the admin service
- Admin service uses the anon key which respects RLS
- With RLS disabled temporarily, admins can see all users
- After proper RLS is applied, we'll need to use service role key for admin operations

## Next Steps After Both Migrations

If you still see issues with UserManagementScreen showing 0 users after applying the proper RLS:
1. We'll need to add a service role key to .env
2. Update admin.service.js to use service role for admin operations
3. Service role bypasses RLS completely for admin functions

## Files Created
- `supabase/migrations/010_emergency_fix_rls.sql` - Emergency fix (run first)
- `supabase/migrations/011_proper_rls_policies.sql` - Proper solution (run second)
