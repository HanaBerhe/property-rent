-- Simple Test Data Insertion (No DO blocks)
-- Run this in Supabase SQL Editor

-- ============================================
-- UC-19: CORPORATE ACCOUNTS (SKIP FOR NOW - will add manually if needed)
-- ============================================
-- Note: Corporate accounts can be added via the app UI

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
LIMIT 20;

-- ============================================
-- UC-15, UC-16: BOOKINGS
-- ============================================

INSERT INTO bookings (
  equipment_id,
  customer_id,
  vendor_id,
  start_date,
  end_date,
  total_days,
  price_per_day,
  subtotal,
  total_amount,
  status
)
SELECT 
  e.id as equipment_id,
  (SELECT id FROM profiles WHERE role IN ('customer', 'corporate') ORDER BY RANDOM() LIMIT 1) as customer_id,
  e.vendor_id,
  CURRENT_DATE + (INTERVAL '1 day' * (ROW_NUMBER() OVER())) as start_date,
  CURRENT_DATE + (INTERVAL '1 day' * (ROW_NUMBER() OVER() + 7)) as end_date,
  7 as total_days,
  e.price_per_day,
  e.price_per_day * 7 as subtotal,
  e.price_per_day * 7 as total_amount,
  CASE (ROW_NUMBER() OVER()) % 6
    WHEN 0 THEN 'pending'
    WHEN 1 THEN 'approved'
    WHEN 2 THEN 'active'
    WHEN 3 THEN 'completed'
    WHEN 4 THEN 'rejected'
    ELSE 'pending'
  END::booking_status as status
FROM equipment e
WHERE e.is_active = true
LIMIT 30;

-- ============================================
-- UC-28: PAYMENTS
-- ============================================

INSERT INTO payments (
  booking_id,
  payer_id,
  receiver_id,
  amount,
  payment_method,
  status,
  transaction_reference
)
SELECT 
  b.id as booking_id,
  b.customer_id as payer_id,
  b.vendor_id as receiver_id,
  b.total_amount as amount,
  CASE (ROW_NUMBER() OVER()) % 4
    WHEN 0 THEN 'bank_transfer'
    WHEN 1 THEN 'chapa'
    WHEN 2 THEN 'telebirr'
    ELSE 'cash'
  END::payment_method as payment_method,
  CASE (ROW_NUMBER() OVER()) % 4
    WHEN 0 THEN 'pending'
    WHEN 1 THEN 'completed'
    WHEN 2 THEN 'completed'
    ELSE 'completed'
  END::payment_status as status,
  'TXN-' || LPAD((ROW_NUMBER() OVER())::text, 12, '0') as transaction_reference
FROM bookings b
WHERE b.status IN ('approved', 'active', 'completed')
LIMIT 25;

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

-- ============================================
-- INSURANCE POLICIES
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

-- ============================================
-- MAINTENANCE RECORDS
-- ============================================

INSERT INTO maintenance_records (
  equipment_id,
  vendor_id,
  maintenance_date,
  maintenance_type,
  description,
  cost,
  performed_by,
  status,
  next_due_date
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
  CASE (ROW_NUMBER() OVER()) % 3
    WHEN 0 THEN 'completed'
    WHEN 1 THEN 'completed'
    ELSE 'scheduled'
  END as status,
  CURRENT_DATE + (INTERVAL '1 day' * 90) as next_due_date
FROM equipment e
WHERE e.is_active = true
LIMIT 25;

-- ============================================
-- PERFORMANCE RECORDS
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

-- ============================================
-- UC-27: DISPUTES
-- ============================================

INSERT INTO disputes (
  booking_id,
  raised_by,
  against_user,
  title,
  description,
  category,
  status
)
SELECT 
  b.id as booking_id,
  b.customer_id as raised_by,
  b.vendor_id as against_user,
  CASE (ROW_NUMBER() OVER()) % 4
    WHEN 0 THEN 'Equipment Condition Issue'
    WHEN 1 THEN 'Payment Dispute'
    WHEN 2 THEN 'Service Quality Complaint'
    ELSE 'Contract Terms Disagreement'
  END as title,
  'Dispute regarding equipment condition and service quality. Need resolution.' as description,
  CASE (ROW_NUMBER() OVER()) % 4
    WHEN 0 THEN 'damage'
    WHEN 1 THEN 'payment'
    WHEN 2 THEN 'service'
    ELSE 'other'
  END as category,
  CASE (ROW_NUMBER() OVER()) % 4
    WHEN 0 THEN 'open'
    WHEN 1 THEN 'in_progress'
    WHEN 2 THEN 'resolved'
    ELSE 'open'
  END::dispute_status as status
FROM bookings b
WHERE b.status IN ('active', 'completed')
LIMIT 8;

-- ============================================
-- UC-30: NOTIFICATIONS
-- ============================================

INSERT INTO notifications (
  user_id,
  type,
  title,
  message,
  is_read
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
  (RANDOM() > 0.5) as is_read
FROM profiles p
LIMIT 40;

-- ============================================
-- UC-17: CONVERSATIONS
-- ============================================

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
WHERE b.customer_id IS NOT NULL 
  AND b.vendor_id IS NOT NULL
  AND b.customer_id != b.vendor_id
LIMIT 10
ON CONFLICT (participant_1_id, participant_2_id) DO NOTHING;

-- ============================================
-- UC-17: MESSAGES
-- ============================================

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

-- ============================================
-- REVIEWS
-- ============================================

INSERT INTO reviews (
  booking_id,
  equipment_id,
  reviewer_id,
  reviewee_id,
  rating,
  review_text,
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
  END as review_text,
  'equipment' as review_type
FROM bookings b
WHERE b.status = 'completed'
LIMIT 15;

-- Success!
SELECT 'Test data inserted successfully!' as message;
