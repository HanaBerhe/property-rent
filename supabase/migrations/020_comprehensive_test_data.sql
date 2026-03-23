-- Migration: 020_comprehensive_test_data.sql
-- Description: Comprehensive test data for UC-13 through UC-32
-- This script creates realistic test data for all use cases

-- ============================================
-- CLEANUP (Optional - uncomment to reset)
-- ============================================

-- DELETE FROM messages;
-- DELETE FROM conversations;
-- DELETE FROM insurance_claims;
-- DELETE FROM insurance_policies;
-- DELETE FROM maintenance_records;
-- DELETE FROM performance_records;
-- DELETE FROM contracts;
-- DELETE FROM disputes;
-- DELETE FROM reviews;
-- DELETE FROM payments;
-- DELETE FROM bookings;
-- DELETE FROM equipment;
-- DELETE FROM corporate_accounts;
-- DELETE FROM notifications;

-- ============================================
-- TEST USERS (Profiles)
-- ============================================

-- Note: These users should be created via Supabase Auth first
-- This section assumes auth.users already exist
-- We'll create profiles for testing

-- Insert test profiles (if they don't exist)
-- Replace with actual auth.user IDs from your Supabase Auth

DO $
DECLARE
  admin_user_id UUID;
  vendor1_id UUID;
  vendor2_id UUID;
  customer1_id UUID;
  customer2_id UUID;
  corporate_id UUID;
BEGIN
  -- Check if we have any users
  SELECT id INTO admin_user_id FROM profiles WHERE role = 'admin' LIMIT 1;
  
  IF admin_user_id IS NULL THEN
    RAISE NOTICE 'No admin user found. Please create users via Supabase Auth first.';
    RAISE NOTICE 'This script will work with existing users.';
  ELSE
    RAISE NOTICE 'Found existing users. Proceeding with test data creation.';
  END IF;
END $;

-- ============================================
-- UC-19: CORPORATE ACCOUNTS
-- ============================================

INSERT INTO corporate_accounts (
  profile_id,
  company_name,
  registration_number,
  tax_id,
  credit_limit,
  current_balance,
  billing_address,
  contact_person,
  contact_phone,
  contact_email,
  status
)
SELECT 
  p.id as profile_id,
  'Test Corporation ' || ROW_NUMBER() OVER() as company_name,
  'REG-' || LPAD((ROW_NUMBER() OVER())::text, 8, '0') as registration_number,
  'TIN-' || LPAD((ROW_NUMBER() OVER())::text, 10, '0') as tax_id,
  500000 + (ROW_NUMBER() OVER() * 100000) as credit_limit,
  (RANDOM() * 100000)::numeric(12,2) as current_balance,
  'Addis Ababa, Ethiopia' as billing_address,
  'Contact Person ' || ROW_NUMBER() OVER() as contact_person,
  '+251911' || LPAD((ROW_NUMBER() OVER())::text, 6, '0') as contact_phone,
  'contact' || ROW_NUMBER() OVER() || '@testcorp.com' as contact_email,
  'active' as status
FROM profiles p
WHERE p.role IN ('customer', 'corporate')
LIMIT 3
ON CONFLICT (profile_id) DO NOTHING;

RAISE NOTICE '✅ UC-19: Corporate accounts created';

-- ============================================
-- UC-13: EQUIPMENT LISTINGS
-- ============================================

INSERT INTO equipment (
  vendor_id,
  title,
  description,
  category,
  price_per_day,
  price_per_week,
  price_per_month,
  location,
  city,
  region,
  latitude,
  longitude,
  is_available,
  is_active,
  verification_status,
  images
)
SELECT 
  p.id as vendor_id,
  CASE (ROW_NUMBER() OVER()) % 5
    WHEN 0 THEN 'Toyota Land Cruiser 2020'
    WHEN 1 THEN 'Caterpillar Excavator 320D'
    WHEN 2 THEN 'John Deere Tractor 5075E'
    WHEN 3 THEN 'Isuzu Truck NPR 2019'
    ELSE 'Concrete Mixer 500L'
  END as title,
  'High-quality equipment available for rent. Well-maintained and regularly serviced.' as description,
  CASE (ROW_NUMBER() OVER()) % 5
    WHEN 0 THEN 'car'
    WHEN 1 THEN 'construction_machinery'
    WHEN 2 THEN 'field_equipment'
    WHEN 3 THEN 'truck'
    ELSE 'other'
  END::equipment_category as category,
  (500 + RANDOM() * 2000)::numeric(10,2) as price_per_day,
  (3000 + RANDOM() * 10000)::numeric(10,2) as price_per_week,
  (10000 + RANDOM() * 40000)::numeric(10,2) as price_per_month,
  'Addis Ababa, Bole Area' as location,
  'Addis Ababa' as city,
  'Addis Ababa' as region,
  9.0320 + (RANDOM() * 0.1) as latitude,
  38.7469 + (RANDOM() * 0.1) as longitude,
  true as is_available,
  true as is_active,
  CASE (ROW_NUMBER() OVER()) % 3
    WHEN 0 THEN 'verified'
    WHEN 1 THEN 'pending'
    ELSE 'verified'
  END::verification_status as verification_status,
  ARRAY['https://via.placeholder.com/800x600?text=Equipment+Image'] as images
FROM profiles p
WHERE p.role IN ('vendor', 'admin')
LIMIT 20
ON CONFLICT DO NOTHING;

RAISE NOTICE '✅ UC-13: Equipment listings created';

-- ============================================
-- UC-15, UC-16: BOOKINGS (RENTAL REQUESTS)
-- ============================================

INSERT INTO bookings (
  equipment_id,
  customer_id,
  vendor_id,
  start_date,
  end_date,
  total_amount,
  status,
  notes
)
SELECT 
  e.id as equipment_id,
  (SELECT id FROM profiles WHERE role = 'customer' ORDER BY RANDOM() LIMIT 1) as customer_id,
  e.vendor_id,
  CURRENT_DATE + (INTERVAL '1 day' * (ROW_NUMBER() OVER())) as start_date,
  CURRENT_DATE + (INTERVAL '1 day' * (ROW_NUMBER() OVER() + 7)) as end_date,
  e.price_per_day * 7 as total_amount,
  CASE (ROW_NUMBER() OVER()) % 6
    WHEN 0 THEN 'pending'
    WHEN 1 THEN 'approved'
    WHEN 2 THEN 'active'
    WHEN 3 THEN 'completed'
    WHEN 4 THEN 'rejected'
    ELSE 'pending'
  END::booking_status as status,
  'Test booking for equipment rental' as notes
FROM equipment e
WHERE e.is_active = true
LIMIT 30;

RAISE NOTICE '✅ UC-15, UC-16: Bookings created';

-- ============================================
-- UC-28: PAYMENTS
-- ============================================

INSERT INTO payments (
  booking_id,
  payer_id,
  amount,
  payment_method,
  status,
  transaction_reference,
  commission_amount
)
SELECT 
  b.id as booking_id,
  b.customer_id as payer_id,
  b.total_amount as amount,
  CASE (ROW_NUMBER() OVER()) % 5
    WHEN 0 THEN 'bank_transfer'
    WHEN 1 THEN 'chapa'
    WHEN 2 THEN 'telebirr'
    WHEN 3 THEN 'cbe_birr'
    ELSE 'cash'
  END::payment_method as payment_method,
  CASE (ROW_NUMBER() OVER()) % 4
    WHEN 0 THEN 'pending'
    WHEN 1 THEN 'completed'
    WHEN 2 THEN 'completed'
    ELSE 'completed'
  END::payment_status as status,
  'TXN-' || LPAD((ROW_NUMBER() OVER())::text, 12, '0') as transaction_reference,
  (b.total_amount * 0.05)::numeric(10,2) as commission_amount
FROM bookings b
WHERE b.status IN ('approved', 'active', 'completed')
LIMIT 25;

RAISE NOTICE '✅ UC-28: Payments created';

-- ============================================
-- UC-21: CONTRACTS
-- ============================================

INSERT INTO contracts (
  lessee_id,
  lessor_id,
  equipment_id,
  contract_number,
  start_date,
  end_date,
  total_amount,
  monthly_payment,
  status,
  machinery_type,
  plate_number,
  payment_terms,
  withholding_tax_percent
)
SELECT 
  b.customer_id as lessee_id,
  b.vendor_id as lessor_id,
  b.equipment_id,
  'CNT-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-' || LPAD((ROW_NUMBER() OVER())::text, 4, '0') as contract_number,
  b.start_date,
  b.end_date,
  b.total_amount,
  (b.total_amount / 3)::numeric(12,2) as monthly_payment,
  CASE (ROW_NUMBER() OVER()) % 5
    WHEN 0 THEN 'draft'
    WHEN 1 THEN 'pending_signature'
    WHEN 2 THEN 'signed'
    WHEN 3 THEN 'active'
    ELSE 'active'
  END as status,
  e.title as machinery_type,
  'AA-' || LPAD((ROW_NUMBER() OVER())::text, 5, '0') as plate_number,
  'Monthly payment due on the 1st of each month' as payment_terms,
  2.0 as withholding_tax_percent
FROM bookings b
JOIN equipment e ON e.id = b.equipment_id
WHERE b.status IN ('approved', 'active')
LIMIT 15;

RAISE NOTICE '✅ UC-21: Contracts created';

-- ============================================
-- UC-06: INSURANCE POLICIES
-- ============================================

INSERT INTO insurance_policies (
  equipment_id,
  vendor_id,
  policy_number,
  provider,
  coverage_amount,
  premium_amount,
  deductible_amount,
  coverage_type,
  start_date,
  expiry_date,
  status,
  agent_name,
  agent_phone
)
SELECT 
  e.id as equipment_id,
  e.vendor_id,
  'POL-' || TO_CHAR(CURRENT_DATE, 'YYYY') || '-' || LPAD((ROW_NUMBER() OVER())::text, 6, '0') as policy_number,
  CASE (ROW_NUMBER() OVER()) % 4
    WHEN 0 THEN 'Ethiopian Insurance Corporation'
    WHEN 1 THEN 'Awash Insurance Company'
    WHEN 2 THEN 'Nyala Insurance S.C.'
    ELSE 'United Insurance S.C.'
  END as provider,
  (e.price_per_day * 365 * 2)::numeric(12,2) as coverage_amount,
  (e.price_per_day * 15)::numeric(10,2) as premium_amount,
  (e.price_per_day * 2)::numeric(10,2) as deductible_amount,
  CASE (ROW_NUMBER() OVER()) % 3
    WHEN 0 THEN 'comprehensive'
    WHEN 1 THEN 'third_party'
    ELSE 'collision'
  END as coverage_type,
  CURRENT_DATE - INTERVAL '3 months' as start_date,
  CURRENT_DATE + INTERVAL '9 months' as expiry_date,
  'active' as status,
  'Agent ' || (ROW_NUMBER() OVER()) as agent_name,
  '+251911' || LPAD((ROW_NUMBER() OVER())::text, 6, '0') as agent_phone
FROM equipment e
WHERE e.is_active = true AND e.verification_status = 'verified'
LIMIT 15;

RAISE NOTICE '✅ Insurance policies created';

-- ============================================
-- INSURANCE CLAIMS
-- ============================================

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
  'CLM-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-' || LPAD((ROW_NUMBER() OVER())::text, 4, '0') as claim_number,
  CURRENT_DATE - (INTERVAL '1 day' * (ROW_NUMBER() OVER() * 5)) as claim_date,
  CURRENT_DATE - (INTERVAL '1 day' * (ROW_NUMBER() OVER() * 5 + 2)) as incident_date,
  'Equipment damage during operation - requires repair' as description,
  (5000 + RANDOM() * 45000)::numeric(12,2) as claim_amount,
  CASE (ROW_NUMBER() OVER()) % 4
    WHEN 0 THEN 'accident'
    WHEN 1 THEN 'damage'
    WHEN 2 THEN 'breakdown'
    ELSE 'theft'
  END as incident_type,
  CASE (ROW_NUMBER() OVER()) % 5
    WHEN 0 THEN 'submitted'
    WHEN 1 THEN 'processing'
    WHEN 2 THEN 'approved'
    WHEN 3 THEN 'paid'
    ELSE 'processing'
  END as status
FROM insurance_policies ip
LIMIT 10;

RAISE NOTICE '✅ Insurance claims created';

-- ============================================
-- UC-07: MAINTENANCE RECORDS
-- ============================================

INSERT INTO maintenance_records (
  equipment_id,
  vendor_id,
  maintenance_date,
  maintenance_type,
  description,
  cost,
  performed_by,
  next_maintenance_date,
  status
)
SELECT 
  e.id as equipment_id,
  e.vendor_id,
  CURRENT_DATE - (INTERVAL '1 day' * (ROW_NUMBER() OVER() * 15)) as maintenance_date,
  CASE (ROW_NUMBER() OVER()) % 4
    WHEN 0 THEN 'routine'
    WHEN 1 THEN 'repair'
    WHEN 2 THEN 'inspection'
    ELSE 'preventive'
  END as maintenance_type,
  'Regular maintenance service - oil change, filter replacement, general inspection' as description,
  (3000 + RANDOM() * 12000)::numeric(10,2) as cost,
  'Maintenance Team ' || (ROW_NUMBER() OVER() % 3 + 1) as performed_by,
  CURRENT_DATE + (INTERVAL '1 day' * 30) as next_maintenance_date,
  CASE (ROW_NUMBER() OVER()) % 3
    WHEN 0 THEN 'completed'
    WHEN 1 THEN 'completed'
    ELSE 'scheduled'
  END as status
FROM equipment e
WHERE e.is_active = true
LIMIT 25;

RAISE NOTICE '✅ Maintenance records created';

-- ============================================
-- UC-07: PERFORMANCE RECORDS
-- ============================================

INSERT INTO performance_records (
  equipment_id,
  vendor_id,
  record_date,
  hours_used,
  fuel_consumed,
  distance_traveled,
  operator_name,
  efficiency_rating,
  notes
)
SELECT 
  e.id as equipment_id,
  e.vendor_id,
  CURRENT_DATE - (INTERVAL '1 day' * (ROW_NUMBER() OVER())) as record_date,
  (2 + RANDOM() * 10)::numeric(10,2) as hours_used,
  (15 + RANDOM() * 60)::numeric(10,2) as fuel_consumed,
  (30 + RANDOM() * 250)::numeric(10,2) as distance_traveled,
  'Operator ' || ((ROW_NUMBER() OVER()) % 10 + 1) as operator_name,
  (3 + (RANDOM() * 2)::integer) as efficiency_rating,
  'Daily performance tracking' as notes
FROM equipment e
WHERE e.is_active = true
LIMIT 50;

RAISE NOTICE '✅ Performance records created';

-- ============================================
-- UC-27: DISPUTES
-- ============================================

INSERT INTO disputes (
  booking_id,
  complainant_id,
  respondent_id,
  dispute_type,
  description,
  status,
  priority
)
SELECT 
  b.id as booking_id,
  b.customer_id as complainant_id,
  b.vendor_id as respondent_id,
  CASE (ROW_NUMBER() OVER()) % 4
    WHEN 0 THEN 'equipment_condition'
    WHEN 1 THEN 'payment'
    WHEN 2 THEN 'service_quality'
    ELSE 'contract_terms'
  END as dispute_type,
  'Dispute regarding equipment condition and service quality' as description,
  CASE (ROW_NUMBER() OVER()) % 4
    WHEN 0 THEN 'open'
    WHEN 1 THEN 'in_progress'
    WHEN 2 THEN 'resolved'
    ELSE 'open'
  END::dispute_status as status,
  CASE (ROW_NUMBER() OVER()) % 3
    WHEN 0 THEN 'low'
    WHEN 1 THEN 'medium'
    ELSE 'high'
  END as priority
FROM bookings b
WHERE b.status IN ('active', 'completed')
LIMIT 8;

RAISE NOTICE '✅ UC-27: Disputes created';

-- ============================================
-- UC-30: NOTIFICATIONS
-- ============================================

INSERT INTO notifications (
  user_id,
  type,
  title,
  message,
  is_read,
  channel
)
SELECT 
  p.id as user_id,
  CASE (ROW_NUMBER() OVER()) % 6
    WHEN 0 THEN 'booking'
    WHEN 1 THEN 'payment'
    WHEN 2 THEN 'review'
    WHEN 3 THEN 'dispute'
    WHEN 4 THEN 'system'
    ELSE 'promotion'
  END::notification_type as type,
  CASE (ROW_NUMBER() OVER()) % 6
    WHEN 0 THEN 'New Booking Request'
    WHEN 1 THEN 'Payment Received'
    WHEN 2 THEN 'New Review Posted'
    WHEN 3 THEN 'Dispute Update'
    WHEN 4 THEN 'System Maintenance'
    ELSE 'Special Offer Available'
  END as title,
  'This is a test notification message for the Ethioz platform.' as message,
  (RANDOM() > 0.5) as is_read,
  CASE (ROW_NUMBER() OVER()) % 3
    WHEN 0 THEN 'push'
    WHEN 1 THEN 'email'
    ELSE 'sms'
  END as channel
FROM profiles p
LIMIT 40;

RAISE NOTICE '✅ UC-30: Notifications created';

-- ============================================
-- UC-17: CONVERSATIONS & MESSAGES
-- ============================================

-- Create conversations between users
INSERT INTO conversations (
  participant_1_id,
  participant_2_id,
  related_booking_id,
  last_message_text,
  last_message_at,
  is_active
)
SELECT 
  LEAST(b.customer_id, b.vendor_id) as participant_1_id,
  GREATEST(b.customer_id, b.vendor_id) as participant_2_id,
  b.id as related_booking_id,
  'Hello, I would like to discuss the equipment rental.' as last_message_text,
  CURRENT_TIMESTAMP - (INTERVAL '1 hour' * (ROW_NUMBER() OVER())) as last_message_at,
  true as is_active
FROM bookings b
WHERE b.customer_id IS NOT NULL AND b.vendor_id IS NOT NULL
LIMIT 10
ON CONFLICT (participant_1_id, participant_2_id) DO NOTHING;

-- Create messages in conversations
INSERT INTO messages (
  conversation_id,
  sender_id,
  message_text,
  message_type,
  is_read,
  is_delivered
)
SELECT 
  c.id as conversation_id,
  CASE (ROW_NUMBER() OVER(PARTITION BY c.id)) % 2
    WHEN 0 THEN c.participant_1_id
    ELSE c.participant_2_id
  END as sender_id,
  CASE (ROW_NUMBER() OVER(PARTITION BY c.id)) % 4
    WHEN 0 THEN 'Hello, is the equipment still available?'
    WHEN 1 THEN 'Yes, it is available. When do you need it?'
    WHEN 2 THEN 'I need it for next week. Can we discuss the terms?'
    ELSE 'Sure, let me know your requirements.'
  END as message_text,
  'text' as message_type,
  (RANDOM() > 0.3) as is_read,
  true as is_delivered
FROM conversations c
CROSS JOIN generate_series(1, 4) as msg_num
LIMIT 40;

RAISE NOTICE '✅ UC-17: Conversations and messages created';

-- ============================================
-- REVIEWS
-- ============================================

INSERT INTO reviews (
  booking_id,
  equipment_id,
  reviewer_id,
  reviewee_id,
  rating,
  comment,
  review_type
)
SELECT 
  b.id as booking_id,
  b.equipment_id,
  b.customer_id as reviewer_id,
  b.vendor_id as reviewee_id,
  (3 + (RANDOM() * 2)::integer) as rating,
  CASE (ROW_NUMBER() OVER()) % 5
    WHEN 0 THEN 'Excellent equipment and service!'
    WHEN 1 THEN 'Good quality, would rent again.'
    WHEN 2 THEN 'Average experience, equipment was okay.'
    WHEN 3 THEN 'Great value for money!'
    ELSE 'Professional service and well-maintained equipment.'
  END as comment,
  'equipment' as review_type
FROM bookings b
WHERE b.status = 'completed'
LIMIT 15;

RAISE NOTICE '✅ Reviews created';

-- ============================================
-- UPDATE STATISTICS
-- ============================================

-- Update equipment with booking counts
UPDATE equipment e
SET 
  total_bookings = (
    SELECT COUNT(*) 
    FROM bookings b 
    WHERE b.equipment_id = e.id
  ),
  total_revenue = (
    SELECT COALESCE(SUM(b.total_amount), 0) 
    FROM bookings b 
    WHERE b.equipment_id = e.id AND b.status = 'completed'
  )
WHERE EXISTS (SELECT 1 FROM bookings WHERE equipment_id = e.id);

-- Update profile statistics
UPDATE profiles p
SET 
  total_bookings = (
    SELECT COUNT(*) 
    FROM bookings b 
    WHERE b.customer_id = p.id OR b.vendor_id = p.id
  )
WHERE EXISTS (
  SELECT 1 FROM bookings 
  WHERE customer_id = p.id OR vendor_id = p.id
);

RAISE NOTICE '✅ Statistics updated';

-- ============================================
-- VERIFICATION SUMMARY
-- ============================================

DO $
DECLARE
  equipment_count INTEGER;
  booking_count INTEGER;
  payment_count INTEGER;
  contract_count INTEGER;
  insurance_count INTEGER;
  maintenance_count INTEGER;
  performance_count INTEGER;
  dispute_count INTEGER;
  notification_count INTEGER;
  conversation_count INTEGER;
  message_count INTEGER;
  corporate_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO equipment_count FROM equipment;
  SELECT COUNT(*) INTO booking_count FROM bookings;
  SELECT COUNT(*) INTO payment_count FROM payments;
  SELECT COUNT(*) INTO contract_count FROM contracts;
  SELECT COUNT(*) INTO insurance_count FROM insurance_policies;
  SELECT COUNT(*) INTO maintenance_count FROM maintenance_records;
  SELECT COUNT(*) INTO performance_count FROM performance_records;
  SELECT COUNT(*) INTO dispute_count FROM disputes;
  SELECT COUNT(*) INTO notification_count FROM notifications;
  SELECT COUNT(*) INTO conversation_count FROM conversations;
  SELECT COUNT(*) INTO message_count FROM messages;
  SELECT COUNT(*) INTO corporate_count FROM corporate_accounts;
  
  RAISE NOTICE '';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'TEST DATA CREATION SUMMARY';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'UC-13: Equipment Listings: % records', equipment_count;
  RAISE NOTICE 'UC-15,16: Bookings: % records', booking_count;
  RAISE NOTICE 'UC-17: Conversations: % records', conversation_count;
  RAISE NOTICE 'UC-17: Messages: % records', message_count;
  RAISE NOTICE 'UC-19: Corporate Accounts: % records', corporate_count;
  RAISE NOTICE 'UC-21: Contracts: % records', contract_count;
  RAISE NOTICE 'UC-27: Disputes: % records', dispute_count;
  RAISE NOTICE 'UC-28: Payments: % records', payment_count;
  RAISE NOTICE 'UC-30: Notifications: % records', notification_count;
  RAISE NOTICE 'Insurance Policies: % records', insurance_count;
  RAISE NOTICE 'Maintenance Records: % records', maintenance_count;
  RAISE NOTICE 'Performance Records: % records', performance_count;
  RAISE NOTICE '========================================';
  RAISE NOTICE '✅ ALL TEST DATA CREATED SUCCESSFULLY!';
  RAISE NOTICE '========================================';
END $;
