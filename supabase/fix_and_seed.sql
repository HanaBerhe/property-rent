-- FIX AND SEED SCRIPT (UPDATED)
-- 1. Adds missing columns (latitude, longitude) to EQUIPMENT table
-- 2. Adds missing columns (average_rating) to PROFILES table
-- 3. Seeds the database with sample equipment

-- PART 1: Schema Updates
DO $$
BEGIN
    -- EQUIPMENT TABLE FIXES
    -- Add latitude column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'equipment' AND column_name = 'latitude') THEN
        ALTER TABLE equipment ADD COLUMN latitude DECIMAL(10, 8);
    END IF;

    -- Add longitude column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'equipment' AND column_name = 'longitude') THEN
        ALTER TABLE equipment ADD COLUMN longitude DECIMAL(11, 8);
    END IF;

    -- PROFILES TABLE FIXES (Fixes the "column profiles_1.average_rating does not exist" error)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'average_rating') THEN
        ALTER TABLE profiles ADD COLUMN average_rating DECIMAL(3, 2) DEFAULT 0.00;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'total_reviews') THEN
        ALTER TABLE profiles ADD COLUMN total_reviews INTEGER DEFAULT 0;
    END IF;

END $$;

-- PART 2: Seed Data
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
            'Caterpillar 320D Excavator', 
            'construction_machinery', 
            'Heavy duty excavator in excellent working condition. Suitable for all types of excavation work. Price includes operator salary.', 
            12000, 
            'Addis Ababa', 'Addis Ababa', 'Kality, Industrial Zone', 
            ARRAY['https://images.unsplash.com/photo-1581094794329-c8112a89af12?q=80&w=1000&auto=format&fit=crop', 'https://plus.unsplash.com/premium_photo-1664303383407-1b433db0d84c?q=80&w=1000&auto=format&fit=crop'], 
            '["Operator Included", "Fuel Included", "Maintenance"]'::jsonb, 
            v_vendor_id, true, true, 'verified',
            8.9806, 38.7578, NOW() - INTERVAL '2 days'
        ),
        (
            'JCB 3CX Backhoe Loader', 
            'construction_machinery', 
            'Versatile backhoe loader for digging and loading. Well maintained. Minimum rental period: 3 days.', 
            8500, 
            'Adama', 'Oromia', 'Adama Industrial Park', 
            ARRAY['https://images.unsplash.com/photo-1517676643909-3cb4bc3f173b?q=80&w=1000&auto=format&fit=crop'], 
            '["Operator Included"]'::jsonb, 
            v_vendor_id, true, true, 'verified',
            8.5410, 39.2688, NOW() - INTERVAL '5 days'
        );

        -- 2. Vehicles / Cars
        INSERT INTO equipment (
            title, category, description, price_per_day, 
            city, region, address, 
            images, features, 
            vendor_id, is_active, is_available, verification_status,
            latitude, longitude, created_at
        ) VALUES 
        (
            'Toyota Land Cruiser V8', 
            'car', 
            'Luxury V8 Field Vehicle. Perfect for NGOs, Field Trips, and construction site visits. Includes professional driver.', 
            3500, 
            'Addis Ababa', 'Addis Ababa', 'Bole, near Airport', 
            ARRAY['https://images.unsplash.com/photo-1594535182308-8ff2489c761e?q=80&w=1000&auto=format&fit=crop', 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1000&auto=format&fit=crop'], 
            '["Driver Included", "AC", "GPS", "Insurance"]'::jsonb, 
            v_vendor_id, true, true, 'verified',
            9.005401, 38.763611, NOW() - INTERVAL '1 day'
        ),
        (
            'Toyota Hilux Double Cab', 
            'car', 
            'Robust pickup truck for rough terrains. 2021 Model. Available for long term lease.', 
            2800, 
            'Hawassa', 'Sidama', 'Piazza Area', 
            ARRAY['https://images.unsplash.com/photo-1609520505218-742184b963b6?q=80&w=1000&auto=format&fit=crop'], 
            '["Self Drive Allowed", "Insurance"]'::jsonb, 
            v_vendor_id, true, true, 'verified',
            7.0544, 38.4719, NOW() - INTERVAL '10 days'
        );

        -- 3. Trucks
        INSERT INTO equipment (
            title, category, description, price_per_day, 
            city, region, address, 
            images, features, 
            vendor_id, is_active, is_available, verification_status,
            latitude, longitude, created_at
        ) VALUES 
        (
            'Sinotruk Dump Truck', 
            'truck', 
            'Heavy capacity dump truck for construction material transport. 16 cubic meter capacity.', 
            4500, 
            'Addis Ababa', 'Addis Ababa', 'Lebu', 
            ARRAY['https://images.unsplash.com/photo-1591768793310-1854486fb7b3?q=80&w=1000&auto=format&fit=crop'], 
            '["Driver Included"]'::jsonb, 
            v_vendor_id, true, true, 'verified',
            8.9372, 38.7303, NOW() - INTERVAL '3 days'
        );

        -- 4. Field Equipment
        INSERT INTO equipment (
            title, category, description, price_per_day, 
            city, region, address, 
            images, features, 
            vendor_id, is_active, is_available, verification_status,
            latitude, longitude, created_at
        ) VALUES 
        (
            'Diesel Generator 100kVA', 
            'field_equipment', 
            'Silent diesel generator for sites without grid power. Reliable power source.', 
            2000, 
            'Addis Ababa', 'Addis Ababa', 'Mexico Square', 
            ARRAY['https://thumbs.dreamstime.com/b/diesel-electric-generator-16803272.jpg'], 
            '["Maintenance"]'::jsonb, 
            v_vendor_id, true, true, 'verified',
            9.0116, 38.7456, NOW() - INTERVAL '7 days'
        );
        
    END IF;
END $$;
