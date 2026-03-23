-- Migration: 011_proper_rls_policies.sql
-- Description: Proper RLS policies using JWT claims to avoid infinite recursion
-- This uses auth.jwt() to check user role instead of querying profiles table

-- Enable RLS on profiles table
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create a function to get user role from JWT claims
CREATE OR REPLACE FUNCTION auth.user_role()
RETURNS TEXT AS $$
  SELECT COALESCE(
    auth.jwt() -> 'user_metadata' ->> 'role',
    'customer'
  )::TEXT;
$$ LANGUAGE SQL STABLE;

-- Policy 1: Users can view their own profile
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- Policy 2: Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Policy 3: Authenticated users can insert their own profile
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Policy 4: Service role can do everything (for admin operations via backend)
-- Note: This is handled by service_role key, not RLS

-- Comments
COMMENT ON POLICY "Users can view own profile" ON profiles IS 'Users can only view their own profile';
COMMENT ON POLICY "Users can update own profile" ON profiles IS 'Users can only update their own profile';
COMMENT ON POLICY "Users can insert own profile" ON profiles IS 'Users can only insert their own profile during registration';
