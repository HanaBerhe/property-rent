-- Ethioz Rental Platform - Seed Data
-- Migration: 003_seed_data.sql

-- Note: This is for development/testing only
-- In production, users will register through the app

-- ============================================
-- SEED ADMIN USER
-- ============================================

-- Insert admin profile (assumes auth.users already has this user)
-- You'll need to create this user in Supabase Auth first
-- Then update the UUID below with the actual user ID

-- Example admin profile
-- INSERT INTO profiles (id, role, full_name, phone, email, verification_status, verified_at)
-- VALUES (
--     'YOUR-ADMIN-UUID-HERE'::uuid,
--     'admin',
--     'Ethioz Admin',
--     '+251911234567',
--     'admin@ethioz.com',
--     'verified',
--     NOW()
-- );

-- ============================================
-- SEED CATEGORIES (for reference)
-- ============================================

-- Equipment categories are defined in the ENUM
-- 'car', 'construction_machinery', 'field_equipment', 'truck', 'other'

-- Common subcategories for reference:
-- Cars: Sedan, SUV, Pickup, Van
-- Construction: Excavator, Bulldozer, Crane, Loader, Grader
-- Field Equipment: Generator, Compressor, Welding Machine, Concrete Mixer

-- ============================================
-- SEED SAMPLE DATA (Development Only)
-- ============================================

-- Sample Vendor Profile
-- INSERT INTO profiles (id, role, full_name, phone, business_name, verification_status, city, region)
-- VALUES (
--     uuid_generate_v4(),
--     'vendor',
--     'Abebe Kebede',
--     '+251922345678',
--     'Abebe Equipment Rental',
--     'verified',
--     'Addis Ababa',
--     'Addis Ababa'
-- );

-- Sample Customer Profile
-- INSERT INTO profiles (id, role, full_name, phone, city, region)
-- VALUES (
--     uuid_generate_v4(),
--     'customer',
--     'Tigist Haile',
--     '+251933456789',
--     'Addis Ababa',
--     'Addis Ababa'
-- );

-- ============================================
-- USEFUL QUERIES FOR TESTING
-- ============================================

-- Get all verified vendors
-- SELECT id, full_name, business_name, phone, city 
-- FROM profiles 
-- WHERE role = 'vendor' AND verification_status = 'verified';

-- Get available equipment
-- SELECT e.id, e.title, e.category, e.price_per_day, e.city, p.business_name
-- FROM equipment e
-- JOIN profiles p ON e.vendor_id = p.id
-- WHERE e.is_available = true AND e.verification_status = 'verified';

-- Get pending bookings
-- SELECT b.id, e.title, c.full_name as customer, v.business_name as vendor, b.start_date, b.end_date
-- FROM bookings b
-- JOIN equipment e ON b.equipment_id = e.id
-- JOIN profiles c ON b.customer_id = c.id
-- JOIN profiles v ON b.vendor_id = v.id
-- WHERE b.status = 'pending';
