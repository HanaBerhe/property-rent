-- Ethioz Rental Platform - Initial Database Schema
-- Migration: 001_initial_schema.sql
-- Description: Core tables for equipment rental platform

-- ============================================
-- ENABLE EXTENSIONS
-- ============================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable PostGIS for location-based features
CREATE EXTENSION IF NOT EXISTS "postgis";

-- ============================================
-- CUSTOM TYPES (ENUMS)
-- ============================================

-- User roles
CREATE TYPE user_role AS ENUM ('customer', 'vendor', 'corporate', 'admin', 'support');

-- Equipment categories
CREATE TYPE equipment_category AS ENUM (
    'car',
    'construction_machinery',
    'field_equipment',
    'truck',
    'other'
);

-- Booking/Rental status
CREATE TYPE booking_status AS ENUM (
    'pending',
    'approved',
    'rejected',
    'active',
    'completed',
    'cancelled'
);

-- Payment status
CREATE TYPE payment_status AS ENUM (
    'pending',
    'completed',
    'failed',
    'refunded'
);

-- Payment method
CREATE TYPE payment_method AS ENUM (
    'cash',
    'bank_transfer',
    'mobile_money',
    'chapa',
    'telebirr',
    'cbe_birr'
);

-- Verification status
CREATE TYPE verification_status AS ENUM ('pending', 'verified', 'rejected');

-- Dispute status
CREATE TYPE dispute_status AS ENUM ('open', 'in_progress', 'resolved', 'closed');

-- Notification type
CREATE TYPE notification_type AS ENUM (
    'booking',
    'payment',
    'review',
    'dispute',
    'system',
    'promotion'
);

-- ============================================
-- PROFILES TABLE
-- ============================================

CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role user_role NOT NULL DEFAULT 'customer',
    full_name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    avatar_url TEXT,
    
    -- Business information (for vendors)
    business_name TEXT,
    business_license TEXT,
    tin_number TEXT,
    
    -- Location
    city TEXT,
    region TEXT,
    address TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    location GEOGRAPHY(POINT, 4326), -- PostGIS point
    
    -- Corporate account
    is_corporate BOOLEAN DEFAULT FALSE,
    company_name TEXT,
    company_tin TEXT,
    
    -- Verification
    verification_status verification_status DEFAULT 'pending',
    verified_at TIMESTAMPTZ,
    verified_by UUID REFERENCES profiles(id),
    
    -- Ratings
    average_rating DECIMAL(3, 2) DEFAULT 0.00,
    total_reviews INTEGER DEFAULT 0,
    
    -- Account status
    is_active BOOLEAN DEFAULT TRUE,
    is_blocked BOOLEAN DEFAULT FALSE,
    blocked_reason TEXT,
    blocked_at TIMESTAMPTZ,
    
    -- Metadata
    member_since TIMESTAMPTZ DEFAULT NOW(),
    last_active_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for profiles
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_city ON profiles(city);
CREATE INDEX idx_profiles_verification_status ON profiles(verification_status);
CREATE INDEX idx_profiles_location ON profiles USING GIST(location);

-- ============================================
-- EQUIPMENT TABLE
-- ============================================

CREATE TABLE equipment (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vendor_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    
    -- Basic information
    title TEXT NOT NULL,
    description TEXT,
    category equipment_category NOT NULL,
    subcategory TEXT,
    
    -- Specifications
    brand TEXT,
    model TEXT,
    year INTEGER,
    condition TEXT, -- 'excellent', 'good', 'fair'
    
    -- Pricing
    price_per_day DECIMAL(10, 2) NOT NULL,
    price_per_week DECIMAL(10, 2),
    price_per_month DECIMAL(10, 2),
    security_deposit DECIMAL(10, 2) DEFAULT 0,
    
    -- Driver/Operator
    with_driver BOOLEAN DEFAULT FALSE,
    driver_cost_per_day DECIMAL(10, 2) DEFAULT 0,
    
    -- Location
    city TEXT NOT NULL,
    region TEXT NOT NULL,
    address TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    location GEOGRAPHY(POINT, 4326),
    
    -- Media
    images TEXT[] DEFAULT '{}',
    documents TEXT[] DEFAULT '{}',
    
    -- Availability
    is_available BOOLEAN DEFAULT TRUE,
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Verification
    verification_status verification_status DEFAULT 'pending',
    verified_at TIMESTAMPTZ,
    verified_by UUID REFERENCES profiles(id),
    verification_notes TEXT,
    
    -- Features
    features JSONB DEFAULT '{}',
    
    -- Statistics
    total_bookings INTEGER DEFAULT 0,
    total_revenue DECIMAL(12, 2) DEFAULT 0,
    average_rating DECIMAL(3, 2) DEFAULT 0.00,
    total_reviews INTEGER DEFAULT 0,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for equipment
CREATE INDEX idx_equipment_vendor ON equipment(vendor_id);
CREATE INDEX idx_equipment_category ON equipment(category);
CREATE INDEX idx_equipment_city ON equipment(city);
CREATE INDEX idx_equipment_verification ON equipment(verification_status);
CREATE INDEX idx_equipment_available ON equipment(is_available, is_active);
CREATE INDEX idx_equipment_location ON equipment USING GIST(location);
CREATE INDEX idx_equipment_price ON equipment(price_per_day);

-- ============================================
-- BOOKINGS TABLE
-- ============================================

CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Parties involved
    customer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    vendor_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    equipment_id UUID NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
    
    -- Booking details
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_days INTEGER NOT NULL,
    
    -- Pricing
    price_per_day DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    driver_cost DECIMAL(10, 2) DEFAULT 0,
    security_deposit DECIMAL(10, 2) DEFAULT 0,
    total_amount DECIMAL(10, 2) NOT NULL,
    
    -- Driver
    with_driver BOOLEAN DEFAULT FALSE,
    driver_name TEXT,
    driver_phone TEXT,
    
    -- Status
    status booking_status DEFAULT 'pending',
    
    -- Notes
    customer_notes TEXT,
    vendor_notes TEXT,
    
    -- Timestamps
    approved_at TIMESTAMPTZ,
    rejected_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    cancelled_at TIMESTAMPTZ,
    cancelled_by UUID REFERENCES profiles(id),
    cancellation_reason TEXT,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for bookings
CREATE INDEX idx_bookings_customer ON bookings(customer_id);
CREATE INDEX idx_bookings_vendor ON bookings(vendor_id);
CREATE INDEX idx_bookings_equipment ON bookings(equipment_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_dates ON bookings(start_date, end_date);

-- ============================================
-- PAYMENTS TABLE
-- ============================================

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Related entities
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    payer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    receiver_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    
    -- Payment details
    amount DECIMAL(10, 2) NOT NULL,
    payment_method payment_method NOT NULL,
    status payment_status DEFAULT 'pending',
    
    -- Transaction details
    transaction_id TEXT,
    reference_number TEXT,
    payment_proof_url TEXT,
    
    -- Chapa/Payment gateway details
    chapa_tx_ref TEXT,
    chapa_checkout_url TEXT,
    
    -- Notes
    notes TEXT,
    admin_notes TEXT,
    
    -- Timestamps
    paid_at TIMESTAMPTZ,
    verified_at TIMESTAMPTZ,
    verified_by UUID REFERENCES profiles(id),
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for payments
CREATE INDEX idx_payments_booking ON payments(booking_id);
CREATE INDEX idx_payments_payer ON payments(payer_id);
CREATE INDEX idx_payments_receiver ON payments(receiver_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_transaction ON payments(transaction_id);

-- ============================================
-- REVIEWS TABLE
-- ============================================

CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Related entities
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    reviewer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    reviewee_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    equipment_id UUID REFERENCES equipment(id) ON DELETE CASCADE,
    
    -- Review content
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    
    -- Review aspects (optional detailed ratings)
    communication_rating INTEGER CHECK (communication_rating >= 1 AND communication_rating <= 5),
    condition_rating INTEGER CHECK (condition_rating >= 1 AND condition_rating <= 5),
    value_rating INTEGER CHECK (value_rating >= 1 AND value_rating <= 5),
    
    -- Response
    response_text TEXT,
    responded_at TIMESTAMPTZ,
    
    -- Moderation
    is_visible BOOLEAN DEFAULT TRUE,
    is_flagged BOOLEAN DEFAULT FALSE,
    flag_reason TEXT,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Ensure one review per booking per user
    UNIQUE(booking_id, reviewer_id)
);

-- Indexes for reviews
CREATE INDEX idx_reviews_booking ON reviews(booking_id);
CREATE INDEX idx_reviews_reviewer ON reviews(reviewer_id);
CREATE INDEX idx_reviews_reviewee ON reviews(reviewee_id);
CREATE INDEX idx_reviews_equipment ON reviews(equipment_id);
CREATE INDEX idx_reviews_rating ON reviews(rating);

-- ============================================
-- DISPUTES TABLE
-- ============================================

CREATE TABLE disputes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Related entities
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    raised_by UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    against_user UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    
    -- Dispute details
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT, -- 'payment', 'damage', 'service', 'other'
    status dispute_status DEFAULT 'open',
    
    -- Evidence
    evidence_urls TEXT[] DEFAULT '{}',
    
    -- Resolution
    resolution_notes TEXT,
    resolved_by UUID REFERENCES profiles(id),
    resolved_at TIMESTAMPTZ,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for disputes
CREATE INDEX idx_disputes_booking ON disputes(booking_id);
CREATE INDEX idx_disputes_raised_by ON disputes(raised_by);
CREATE INDEX idx_disputes_status ON disputes(status);

-- ============================================
-- NOTIFICATIONS TABLE
-- ============================================

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Recipient
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    
    -- Notification content
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type notification_type NOT NULL,
    
    -- Related entities
    related_booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
    related_payment_id UUID REFERENCES payments(id) ON DELETE CASCADE,
    related_dispute_id UUID REFERENCES disputes(id) ON DELETE CASCADE,
    
    -- Status
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMPTZ,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for notifications
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);
CREATE INDEX idx_notifications_type ON notifications(type);
CREATE INDEX idx_notifications_created ON notifications(created_at DESC);

-- ============================================
-- CORPORATE ACCOUNTS TABLE
-- ============================================

CREATE TABLE corporate_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Profile reference
    profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    
    -- Company details
    company_name TEXT NOT NULL,
    company_tin TEXT NOT NULL,
    company_address TEXT,
    company_phone TEXT,
    company_email TEXT,
    
    -- Credit limit
    credit_limit DECIMAL(12, 2) DEFAULT 0,
    current_balance DECIMAL(12, 2) DEFAULT 0,
    
    -- Billing
    billing_cycle TEXT DEFAULT 'monthly', -- 'weekly', 'monthly', 'quarterly'
    payment_terms INTEGER DEFAULT 30, -- days
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for corporate accounts
CREATE INDEX idx_corporate_profile ON corporate_accounts(profile_id);

-- ============================================
-- AUDIT LOGS TABLE
-- ============================================

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- User who performed the action
    user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    
    -- Action details
    action TEXT NOT NULL,
    table_name TEXT NOT NULL,
    record_id UUID,
    
    -- Changes
    old_values JSONB,
    new_values JSONB,
    
    -- Request details
    ip_address INET,
    user_agent TEXT,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for audit logs
CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_table ON audit_logs(table_name);
CREATE INDEX idx_audit_created ON audit_logs(created_at DESC);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Update location point from lat/lng
CREATE OR REPLACE FUNCTION update_location_point()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.latitude IS NOT NULL AND NEW.longitude IS NOT NULL THEN
        NEW.location = ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326)::geography;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Search equipment nearby (PostGIS)
CREATE OR REPLACE FUNCTION search_equipment_nearby(
    lat DECIMAL,
    lng DECIMAL,
    radius_km INTEGER DEFAULT 50
)
RETURNS TABLE (
    id UUID,
    title TEXT,
    category equipment_category,
    price_per_day DECIMAL,
    distance_km DECIMAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        e.id,
        e.title,
        e.category,
        e.price_per_day,
        ROUND(ST_Distance(
            e.location,
            ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography
        ) / 1000, 2) as distance_km
    FROM equipment e
    WHERE 
        e.is_available = TRUE
        AND e.is_active = TRUE
        AND e.verification_status = 'verified'
        AND ST_DWithin(
            e.location,
            ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography,
            radius_km * 1000
        )
    ORDER BY distance_km;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- TRIGGERS
-- ============================================

-- Updated_at triggers
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_equipment_updated_at BEFORE UPDATE ON equipment
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_disputes_updated_at BEFORE UPDATE ON disputes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_corporate_accounts_updated_at BEFORE UPDATE ON corporate_accounts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Location point triggers
CREATE TRIGGER update_profiles_location BEFORE INSERT OR UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_location_point();

CREATE TRIGGER update_equipment_location BEFORE INSERT OR UPDATE ON equipment
    FOR EACH ROW EXECUTE FUNCTION update_location_point();

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TABLE profiles IS 'User profiles for customers, vendors, and admins';
COMMENT ON TABLE equipment IS 'Equipment/vehicle listings available for rent';
COMMENT ON TABLE bookings IS 'Rental bookings and their lifecycle';
COMMENT ON TABLE payments IS 'Payment transactions for bookings';
COMMENT ON TABLE reviews IS 'Reviews and ratings for equipment and users';
COMMENT ON TABLE disputes IS 'Dispute management between users';
COMMENT ON TABLE notifications IS 'User notifications';
COMMENT ON TABLE corporate_accounts IS 'Corporate customer accounts with credit facilities';
COMMENT ON TABLE audit_logs IS 'System audit trail for important actions';
