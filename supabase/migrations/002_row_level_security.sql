-- Ethioz Rental Platform - Row Level Security Policies
-- Migration: 002_row_level_security.sql

-- ============================================
-- ENABLE RLS ON ALL TABLES
-- ============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE corporate_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Get current user's role
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS user_role AS $$
    SELECT role FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- Check if user is admin or support
CREATE OR REPLACE FUNCTION is_admin_or_support()
RETURNS BOOLEAN AS $$
    SELECT EXISTS (
        SELECT 1 FROM profiles 
        WHERE id = auth.uid() 
        AND role IN ('admin', 'support')
    );
$$ LANGUAGE sql SECURITY DEFINER;

-- Check if user is vendor
CREATE OR REPLACE FUNCTION is_vendor()
RETURNS BOOLEAN AS $$
    SELECT EXISTS (
        SELECT 1 FROM profiles 
        WHERE id = auth.uid() 
        AND role = 'vendor'
    );
$$ LANGUAGE sql SECURITY DEFINER;

-- ============================================
-- PROFILES POLICIES
-- ============================================

-- Anyone can view verified profiles (for vendor listings)
CREATE POLICY "Public profiles are viewable by everyone"
    ON profiles FOR SELECT
    USING (verification_status = 'verified' OR id = auth.uid());

-- Users can view their own profile
CREATE POLICY "Users can view own profile"
    ON profiles FOR SELECT
    USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
    ON profiles FOR UPDATE
    USING (auth.uid() = id);

-- Only admins can update verification status
CREATE POLICY "Admins can update any profile"
    ON profiles FOR UPDATE
    USING (is_admin_or_support());

-- Users can insert their own profile (during registration)
CREATE POLICY "Users can insert own profile"
    ON profiles FOR INSERT
    WITH CHECK (auth.uid() = id);

-- ============================================
-- EQUIPMENT POLICIES
-- ============================================

-- Anyone can view available and verified equipment
CREATE POLICY "Anyone can view available equipment"
    ON equipment FOR SELECT
    USING (
        is_available = true 
        AND verification_status = 'verified'
        AND is_active = true
    );

-- Vendors can view their own equipment (any status)
CREATE POLICY "Vendors can view own equipment"
    ON equipment FOR SELECT
    USING (auth.uid() = vendor_id);

-- Admins can view all equipment
CREATE POLICY "Admins can view all equipment"
    ON equipment FOR SELECT
    USING (is_admin_or_support());

-- Vendors can insert equipment
CREATE POLICY "Vendors can insert equipment"
    ON equipment FOR INSERT
    WITH CHECK (
        auth.uid() = vendor_id 
        AND get_user_role() IN ('vendor', 'admin')
    );

-- Vendors can update their own equipment
CREATE POLICY "Vendors can update own equipment"
    ON equipment FOR UPDATE
    USING (auth.uid() = vendor_id);

-- Admins can update any equipment (for verification)
CREATE POLICY "Admins can update any equipment"
    ON equipment FOR UPDATE
    USING (is_admin_or_support());

-- Vendors can delete their own equipment
CREATE POLICY "Vendors can delete own equipment"
    ON equipment FOR DELETE
    USING (auth.uid() = vendor_id);

-- ============================================
-- BOOKINGS POLICIES
-- ============================================

-- Customers can view their own bookings
CREATE POLICY "Customers can view own bookings"
    ON bookings FOR SELECT
    USING (auth.uid() = customer_id);

-- Vendors can view bookings for their equipment
CREATE POLICY "Vendors can view equipment bookings"
    ON bookings FOR SELECT
    USING (auth.uid() = vendor_id);

-- Admins can view all bookings
CREATE POLICY "Admins can view all bookings"
    ON bookings FOR SELECT
    USING (is_admin_or_support());

-- Customers can create bookings
CREATE POLICY "Customers can create bookings"
    ON bookings FOR INSERT
    WITH CHECK (
        auth.uid() = customer_id
        AND get_user_role() IN ('customer', 'corporate', 'admin')
    );

-- Customers can update their own pending bookings
CREATE POLICY "Customers can update own pending bookings"
    ON bookings FOR UPDATE
    USING (
        auth.uid() = customer_id 
        AND status = 'pending'
    );

-- Vendors can update bookings for their equipment (approve/reject)
CREATE POLICY "Vendors can update equipment bookings"
    ON bookings FOR UPDATE
    USING (auth.uid() = vendor_id);

-- Admins can update any booking
CREATE POLICY "Admins can update any booking"
    ON bookings FOR UPDATE
    USING (is_admin_or_support());

-- ============================================
-- PAYMENTS POLICIES
-- ============================================

-- Users can view payments they're involved in
CREATE POLICY "Users can view own payments"
    ON payments FOR SELECT
    USING (
        auth.uid() = payer_id 
        OR auth.uid() = receiver_id
    );

-- Admins can view all payments
CREATE POLICY "Admins can view all payments"
    ON payments FOR SELECT
    USING (is_admin_or_support());

-- Customers can create payments
CREATE POLICY "Customers can create payments"
    ON payments FOR INSERT
    WITH CHECK (auth.uid() = payer_id);

-- Admins can update payments (verification)
CREATE POLICY "Admins can update payments"
    ON payments FOR UPDATE
    USING (is_admin_or_support());

-- ============================================
-- REVIEWS POLICIES
-- ============================================

-- Anyone can view visible reviews
CREATE POLICY "Anyone can view visible reviews"
    ON reviews FOR SELECT
    USING (is_visible = true);

-- Users can view their own reviews
CREATE POLICY "Users can view own reviews"
    ON reviews FOR SELECT
    USING (auth.uid() = reviewer_id OR auth.uid() = reviewee_id);

-- Users can create reviews for completed bookings
CREATE POLICY "Users can create reviews"
    ON reviews FOR INSERT
    WITH CHECK (
        auth.uid() = reviewer_id
        AND EXISTS (
            SELECT 1 FROM bookings
            WHERE id = booking_id
            AND status = 'completed'
            AND (customer_id = auth.uid() OR vendor_id = auth.uid())
        )
    );

-- Users can update their own reviews
CREATE POLICY "Users can update own reviews"
    ON reviews FOR UPDATE
    USING (auth.uid() = reviewer_id);

-- Admins can update any review (hide/show)
CREATE POLICY "Admins can update any review"
    ON reviews FOR UPDATE
    USING (is_admin_or_support());

-- ============================================
-- DISPUTES POLICIES
-- ============================================

-- Users can view disputes they're involved in
CREATE POLICY "Users can view own disputes"
    ON disputes FOR SELECT
    USING (
        auth.uid() = raised_by 
        OR auth.uid() = against_user
    );

-- Admins can view all disputes
CREATE POLICY "Admins can view all disputes"
    ON disputes FOR SELECT
    USING (is_admin_or_support());

-- Users can create disputes for their bookings
CREATE POLICY "Users can create disputes"
    ON disputes FOR INSERT
    WITH CHECK (
        auth.uid() = raised_by
        AND EXISTS (
            SELECT 1 FROM bookings
            WHERE id = booking_id
            AND (customer_id = auth.uid() OR vendor_id = auth.uid())
        )
    );

-- Admins can update disputes (resolution)
CREATE POLICY "Admins can update disputes"
    ON disputes FOR UPDATE
    USING (is_admin_or_support());

-- ============================================
-- NOTIFICATIONS POLICIES
-- ============================================

-- Users can view their own notifications
CREATE POLICY "Users can view own notifications"
    ON notifications FOR SELECT
    USING (auth.uid() = user_id);

-- Users can update their own notifications (mark as read)
CREATE POLICY "Users can update own notifications"
    ON notifications FOR UPDATE
    USING (auth.uid() = user_id);

-- System can insert notifications (via service role)
CREATE POLICY "System can insert notifications"
    ON notifications FOR INSERT
    WITH CHECK (true);

-- ============================================
-- CORPORATE ACCOUNTS POLICIES
-- ============================================

-- Corporate users can view their own account
CREATE POLICY "Corporate users can view own account"
    ON corporate_accounts FOR SELECT
    USING (auth.uid() = profile_id);

-- Admins can view all corporate accounts
CREATE POLICY "Admins can view all corporate accounts"
    ON corporate_accounts FOR SELECT
    USING (is_admin_or_support());

-- Admins can manage corporate accounts
CREATE POLICY "Admins can manage corporate accounts"
    ON corporate_accounts FOR ALL
    USING (is_admin_or_support());

-- ============================================
-- AUDIT LOGS POLICIES
-- ============================================

-- Only admins can view audit logs
CREATE POLICY "Admins can view audit logs"
    ON audit_logs FOR SELECT
    USING (is_admin_or_support());

-- System can insert audit logs (via service role)
CREATE POLICY "System can insert audit logs"
    ON audit_logs FOR INSERT
    WITH CHECK (true);

-- ============================================
-- STORAGE POLICIES (for Supabase Storage)
-- ============================================

-- Equipment images bucket
INSERT INTO storage.buckets (id, name, public) 
VALUES ('equipment-images', 'equipment-images', true)
ON CONFLICT DO NOTHING;

-- Documents bucket (private)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('documents', 'documents', false)
ON CONFLICT DO NOTHING;

-- Payment proofs bucket (private)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('payment-proofs', 'payment-proofs', false)
ON CONFLICT DO NOTHING;

-- Equipment images - anyone can view, vendors can upload
CREATE POLICY "Anyone can view equipment images"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'equipment-images');

CREATE POLICY "Vendors can upload equipment images"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id = 'equipment-images'
        AND is_vendor()
    );

-- Documents - only owner and admins can view
CREATE POLICY "Users can view own documents"
    ON storage.objects FOR SELECT
    USING (
        bucket_id = 'documents'
        AND (auth.uid()::text = (storage.foldername(name))[1] OR is_admin_or_support())
    );

CREATE POLICY "Users can upload own documents"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id = 'documents'
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- Payment proofs - only involved parties and admins can view
CREATE POLICY "Users can view payment proofs"
    ON storage.objects FOR SELECT
    USING (
        bucket_id = 'payment-proofs'
        AND (auth.uid()::text = (storage.foldername(name))[1] OR is_admin_or_support())
    );

CREATE POLICY "Users can upload payment proofs"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id = 'payment-proofs'
        AND auth.uid()::text = (storage.foldername(name))[1]
    );
