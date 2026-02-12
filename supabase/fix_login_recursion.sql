-- FIX FOR INFINITE RECURSION ERROR (Postgres Error 42P17)
-- Run this entire script in the Supabase SQL Editor

-- 1. Fix RLS Policies for Profiles table
-- The error "infinite recursion detected" happens when a policy queries the same table it protects
-- without a way to break the loop (e.g. checking 'role' in profiles while trying to read profiles).

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Drop all potentially conflicting old policies
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Enable read access for all users" ON profiles;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON profiles;
DROP POLICY IF EXISTS "Enable update for users based on email" ON profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON profiles;

-- 2. Create simplified, safe policies

-- READ: Allow Public Access (Authenticated & Anon if configured)
-- We need this because users need to see Vendor profiles (Name, Avatar) when browsing equipment.
-- 'true' condition is extremely fast and avoids recursion.
CREATE POLICY "Public profiles are viewable by everyone" 
ON profiles FOR SELECT 
USING (true);

-- INSERT: Allow users to insert their own profile during signup
CREATE POLICY "Users can insert own profile" 
ON profiles FOR INSERT 
WITH CHECK (auth.uid() = id);

-- UPDATE: Allow users to update their own profile
CREATE POLICY "Users can update own profile" 
ON profiles FOR UPDATE 
USING (auth.uid() = id);

-- 3. Grant Permissions (just in case they were revoked)
GRANT ALL ON profiles TO postgres;
GRANT ALL ON profiles TO service_role;
GRANT ALL ON profiles TO authenticated;
GRANT ALL ON profiles TO anon;
