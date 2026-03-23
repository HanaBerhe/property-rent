-- Remove the trigger that's causing issues
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Update RLS policy to allow inserts without authentication
-- This is needed because users aren't authenticated immediately after signup with email confirmation
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

-- Allow service role to insert profiles (this is what the auth system uses)
CREATE POLICY "Service role can insert profiles"
  ON profiles FOR INSERT
  TO service_role
  WITH CHECK (true);

-- Allow authenticated users to insert their own profile
CREATE POLICY "Authenticated users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Allow anon users to insert profiles during signup
CREATE POLICY "Anon users can insert profiles during signup"
  ON profiles FOR INSERT
  TO anon
  WITH CHECK (true);
