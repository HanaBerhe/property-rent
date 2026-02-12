-- Fix for "new row violates row-level security policy" and missing column issues

-- 1. Ensure 'features' column exists (safe if already exists)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'equipment' AND column_name = 'features') THEN
        ALTER TABLE equipment ADD COLUMN features JSONB DEFAULT '{}';
    END IF;
END $$;

-- 2. Drop restrictive policies for Equipment Insertion
DROP POLICY IF EXISTS "Vendors can insert equipment" ON equipment;

-- 3. Create permissive policy for Equipment (Allow any auth user to insert)
CREATE POLICY "Authenticated users can insert equipment"
    ON equipment FOR INSERT
    WITH CHECK (
        auth.uid() = vendor_id 
    );

-- 4. Drop restrictive policies for Storage Upload
DROP POLICY IF EXISTS "Vendors can upload equipment images" ON storage.objects;

-- 5. Create permissive policy for Storage (Allow any auth user to upload)
CREATE POLICY "Authenticated users can upload equipment images"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id = 'equipment-images' 
        AND auth.role() = 'authenticated'
    );

-- 6. Ensure Equipment Images bucket is publicly viewable
DROP POLICY IF EXISTS "Anyone can view equipment images" ON storage.objects;
CREATE POLICY "Anyone can view equipment images"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'equipment-images');

