-- RESET AND SEED (FINAL)
-- Use this to Clean Up duplicate data and fix all schema issues

-- 1. FIX SCHEMA ISSUES
DO $$
BEGIN
    -- Add latitude/longitude to equipment
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'equipment' AND column_name = 'latitude') THEN
        ALTER TABLE equipment ADD COLUMN latitude DECIMAL(10, 8);
        ALTER TABLE equipment ADD COLUMN longitude DECIMAL(11, 8);
    END IF;

    -- Add rating columns to profiles
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'average_rating') THEN
        ALTER TABLE profiles ADD COLUMN average_rating DECIMAL(3, 2) DEFAULT 0.00;
        ALTER TABLE profiles ADD COLUMN total_reviews INTEGER DEFAULT 0;
    END IF;
END $$;

-- 2. CLEAR EXISTING EQUIPMENT (To remove duplicates)
TRUNCATE TABLE equipment CASCADE;

-- 3. SEED FRESH DATA
DO $$
DECLARE
    v_vendor_id UUID;
BEGIN
    -- Get the first user to assign as vendor
    SELECT id INTO v_vendor_id FROM profiles LIMIT 1;

    IF v_vendor_id IS NOT NULL THEN
        -- 1. Construction Machinery
        INSERT INTO equipment (
            title, category, description, price_per_day, 
            city, region, address, 
            images, features, 
            vendor_id, is_active, is_available, verification_status,
            latitude, longitude, created_at
        ) VALUES 
        (
            'Caterpillar 320D Excavator', 'construction_machinery', 
            'Heavy duty excavator in excellent working condition. Suitable for all types of excavation work.', 
            12000, 'Addis Ababa', 'Addis Ababa', 'Kality, Industrial Zone', 
            ARRAY['https://images.unsplash.com/photo-1581094794329-c8112a89af12?q=80&w=1000&auto=format&fit=crop'], 
            '["Operator Included", "Fuel Included", "Maintenance"]'::jsonb, 
            v_vendor_id, true, true, 'verified', 8.9806, 38.7578, NOW()
        ),
        (
            'JCB 3CX Backhoe Loader', 'construction_machinery', 
            'Versatile backhoe loader for digging and loading.', 
            8500, 'Adama', 'Oromia', 'Adama Industrial Park', 
            ARRAY['https://images.unsplash.com/photo-1517676643909-3cb4bc3f173b?q=80&w=1000&auto=format&fit=crop'], 
            '["Operator Included"]'::jsonb, 
            v_vendor_id, true, true, 'verified', 8.5410, 39.2688, NOW()
        ),
        (
            'Toyota Land Cruiser V8', 'car', 
            'Luxury V8 Field Vehicle. Includes professional driver.', 
            3500, 'Addis Ababa', 'Addis Ababa', 'Bole, near Airport', 
            ARRAY['https://images.unsplash.com/photo-1594535182308-8ff2489c761e?q=80&w=1000&auto=format&fit=crop'], 
            '["Driver Included", "AC", "GPS"]'::jsonb, 
            v_vendor_id, true, true, 'verified', 9.0054, 38.7636, NOW()
        ),
        (
            'Sinotruk Dump Truck', 'truck', 
            'Heavy capacity dump truck.', 4500, 'Addis Ababa', 'Addis Ababa', 'Lebu', 
            ARRAY['https://images.unsplash.com/photo-1591768793310-1854486fb7b3?q=80&w=1000&auto=format&fit=crop'], 
            '["Driver Included"]'::jsonb, 
            v_vendor_id, true, true, 'verified', 8.9372, 38.7303, NOW()
        );
    END IF;
END $$;
