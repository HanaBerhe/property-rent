-- Migration: 008_seed_data.sql
-- Description: Seed data for testing all features

-- Note: This assumes you have at least one user account created
-- Replace the UUIDs below with actual user IDs from your profiles table

-- ============================================
-- SAMPLE INSURANCE POLICIES
-- ============================================

-- Insert sample insurance policies (update equipment_id and vendor_id with real IDs)
INSERT INTO insurance_policies (equipment_id, vendor_id, policy_number, provider, coverage_amount, premium_amount, start_date, expiry_date, status)
SELECT 
  e.id as equipment_id,
  e.vendor_id,
  'POL-' || LPAD((ROW_NUMBER() OVER())::text, 6, '0') as policy_number,
  CASE (ROW_NUMBER() OVER()) % 3
    WHEN 0 THEN 'Ethiopian Insurance Corporation'
    WHEN 1 THEN 'Awash Insurance'
    ELSE 'Nyala Insurance'
  END as provider,
  e.price_per_day * 365 * 1.5 as coverage_amount,
  e.price_per_day * 12 as premium_amount,
  CURRENT_DATE - INTERVAL '6 months' as start_date,
  CURRENT_DATE + INTERVAL '6 months' as expiry_date,
  'active' as status
FROM equipment e
WHERE e.is_active = true
LIMIT 10;

-- ============================================
-- SAMPLE CONTRACTS
-- ============================================

-- Insert sample contracts
INSERT INTO contracts (
  lessee_id, 
  lessor_id, 
  equipment_id, 
  contract_number,
  machinery_type,
  plate_number,
  start_date,
  end_date,
  total_amount,
  status
)
SELECT 
  (SELECT id FROM profiles WHERE role = 'customer' LIMIT 1) as lessee_id,
  e.vendor_id as lessor_id,
  e.id as equipment_id,
  'CNT-' || LPAD((ROW_NUMBER() OVER())::text, 6, '0') as contract_number,
  e.title as machinery_type,
  'AA-' || LPAD((ROW_NUMBER() OVER())::text, 5, '0') as plate_number,
  CURRENT_DATE as start_date,
  CURRENT_DATE + INTERVAL '3 months' as end_date,
  e.price_per_day * 90 as total_amount,
  CASE (ROW_NUMBER() OVER()) % 4
    WHEN 0 THEN 'draft'
    WHEN 1 THEN 'pending_signature'
    WHEN 2 THEN 'signed'
    ELSE 'active'
  END as status
FROM equipment e
WHERE e.is_active = true
LIMIT 5;

-- ============================================
-- SAMPLE MAINTENANCE RECORDS
-- ============================================

-- Insert sample maintenance records
INSERT INTO maintenance_records (
  equipment_id,
  vendor_id,
  maintenance_date,
  maintenance_type,
  description,
  cost,
  performed_by,
  status
)
SELECT 
  e.id as equipment_id,
  e.vendor_id,
  CURRENT_DATE - (INTERVAL '1 day' * (ROW_NUMBER() OVER() * 30)) as maintenance_date,
  CASE (ROW_NUMBER() OVER()) % 4
    WHEN 0 THEN 'routine'
    WHEN 1 THEN 'repair'
    WHEN 2 THEN 'inspection'
    ELSE 'preventive'
  END as maintenance_type,
  'Regular maintenance service performed' as description,
  5000 + (RANDOM() * 10000)::numeric(10,2) as cost,
  'Maintenance Team' as performed_by,
  'completed' as status
FROM equipment e
WHERE e.is_active = true
LIMIT 15;

-- ============================================
-- SAMPLE PERFORMANCE RECORDS
-- ============================================

-- Insert sample performance records
INSERT INTO performance_records (
  equipment_id,
  vendor_id,
  record_date,
  hours_used,
  fuel_consumed,
  distance_traveled,
  operator_name,
  efficiency_rating
)
SELECT 
  e.id as equipment_id,
  e.vendor_id,
  CURRENT_DATE - (INTERVAL '1 day' * (ROW_NUMBER() OVER())) as record_date,
  (4 + RANDOM() * 8)::numeric(10,2) as hours_used,
  (20 + RANDOM() * 50)::numeric(10,2) as fuel_consumed,
  (50 + RANDOM() * 200)::numeric(10,2) as distance_traveled,
  'Operator ' || (ROW_NUMBER() OVER()) as operator_name,
  (3 + RANDOM() * 2)::integer as efficiency_rating
FROM equipment e
WHERE e.is_active = true
LIMIT 30;

-- ============================================
-- SAMPLE INSURANCE CLAIMS
-- ============================================

-- Insert sample insurance claims
INSERT INTO insurance_claims (
  policy_id,
  equipment_id,
  claimant_id,
  claim_number,
  claim_date,
  incident_date,
  description,
  claim_amount,
  incident_type,
  status
)
SELECT 
  ip.id as policy_id,
  ip.equipment_id,
  ip.vendor_id as claimant_id,
  'CLM-' || LPAD((ROW_NUMBER() OVER())::text, 6, '0') as claim_number,
  CURRENT_DATE - INTERVAL '1 month' as claim_date,
  CURRENT_DATE - INTERVAL '1 month' - INTERVAL '2 days' as incident_date,
  'Minor accident during operation' as description,
  (10000 + RANDOM() * 50000)::numeric(12,2) as claim_amount,
  CASE (ROW_NUMBER() OVER()) % 3
    WHEN 0 THEN 'accident'
    WHEN 1 THEN 'damage'
    ELSE 'breakdown'
  END as incident_type,
  CASE (ROW_NUMBER() OVER()) % 4
    WHEN 0 THEN 'submitted'
    WHEN 1 THEN 'processing'
    WHEN 2 THEN 'approved'
    ELSE 'paid'
  END as status
FROM insurance_policies ip
LIMIT 8;

-- ============================================
-- UPDATE STATISTICS
-- ============================================

-- Update equipment statistics (only if columns exist)
-- Note: Skip this if your equipment table doesn't have these columns
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'equipment' AND column_name = 'total_bookings'
  ) THEN
    UPDATE equipment SET
      total_bookings = (SELECT COUNT(*) FROM bookings WHERE equipment_id = equipment.id);
  END IF;
  
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'equipment' AND column_name = 'total_revenue'
  ) THEN
    UPDATE equipment SET
      total_revenue = (SELECT COALESCE(SUM(total_amount), 0) FROM bookings WHERE equipment_id = equipment.id AND status = 'completed');
  END IF;
END $$;

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TABLE insurance_policies IS 'Sample insurance policies for testing';
COMMENT ON TABLE contracts IS 'Sample contracts for testing';
COMMENT ON TABLE maintenance_records IS 'Sample maintenance records for testing';
COMMENT ON TABLE performance_records IS 'Sample performance records for testing';
COMMENT ON TABLE insurance_claims IS 'Sample insurance claims for testing';

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'Seed data inserted successfully!';
  RAISE NOTICE 'Created sample data for:';
  RAISE NOTICE '- Insurance Policies';
  RAISE NOTICE '- Contracts';
  RAISE NOTICE '- Maintenance Records';
  RAISE NOTICE '- Performance Records';
  RAISE NOTICE '- Insurance Claims';
END $$;
