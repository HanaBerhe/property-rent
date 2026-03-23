-- Migration: 009_fix_profiles_rls.sql
-- Description: Fix RLS policies for profiles table to allow admins to view all users

-- Drop existing policies if they exist (ignore errors if they don't exist)
DO $$ 
BEGIN
  DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
  DROP POLICY IF EXISTS "Admins can update any profile" ON profiles;
  DROP POLICY IF EXISTS "Admins can insert profiles" ON profiles;
EXCEPTION
  WHEN OTHERS THEN NULL;
END $$;

-- Create policy for admins to view all profiles
CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
      AND p.role = 'admin'
    )
  );

-- Create policy for admins to update any profile
CREATE POLICY "Admins can update any profile"
  ON profiles FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
      AND p.role = 'admin'
    )
  );

-- Create policy for admins to insert profiles
CREATE POLICY "Admins can insert profiles"
  ON profiles FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
      AND p.role = 'admin'
    )
  );

-- Comments
COMMENT ON POLICY "Admins can view all profiles" ON profiles IS 'Admin users can view all user profiles';
COMMENT ON POLICY "Admins can update any profile" ON profiles IS 'Admin users can update any profile';
COMMENT ON POLICY "Admins can insert profiles" ON profiles IS 'Admin users can create new profiles';
