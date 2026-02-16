-- Migration: Payment Proofs Storage
-- Description: Add storage bucket for payment proof uploads (receipts, screenshots)
-- Date: 2024

-- Create storage bucket for payment proofs (if it doesn't exist)
INSERT INTO storage.buckets (id, name, public)
VALUES ('payment-proofs', 'payment-proofs', true)
ON CONFLICT (id) DO NOTHING;

-- Note: If policies already exist, you can skip this migration
-- The bucket is the most important part. Policies can be managed via Supabase Dashboard.

-- Storage policies for payment-proofs bucket
-- Only create if they don't exist (check in Supabase Dashboard first)

DO $$ 
BEGIN
    -- Allow authenticated users to upload their own payment proofs
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE schemaname = 'storage' 
        AND tablename = 'objects' 
        AND policyname = 'Users can upload payment proofs'
    ) THEN
        CREATE POLICY "Users can upload payment proofs"
        ON storage.objects FOR INSERT
        TO authenticated
        WITH CHECK (
            bucket_id = 'payment-proofs' AND
            (storage.foldername(name))[1] = auth.uid()::text
        );
    END IF;

    -- Allow users to view their own payment proofs
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE schemaname = 'storage' 
        AND tablename = 'objects' 
        AND policyname = 'Users can view their own payment proofs'
    ) THEN
        CREATE POLICY "Users can view their own payment proofs"
        ON storage.objects FOR SELECT
        TO authenticated
        USING (
            bucket_id = 'payment-proofs' AND
            (storage.foldername(name))[1] = auth.uid()::text
        );
    END IF;

    -- Allow admins to view all payment proofs
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE schemaname = 'storage' 
        AND tablename = 'objects' 
        AND policyname = 'Admins can view all payment proofs'
    ) THEN
        CREATE POLICY "Admins can view all payment proofs"
        ON storage.objects FOR SELECT
        TO authenticated
        USING (
            bucket_id = 'payment-proofs' AND
            EXISTS (
                SELECT 1 FROM profiles
                WHERE profiles.id = auth.uid()
                AND profiles.role = 'admin'
            )
        );
    END IF;

    -- Allow vendors to view payment proofs for their bookings
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE schemaname = 'storage' 
        AND tablename = 'objects' 
        AND policyname = 'Vendors can view payment proofs for their bookings'
    ) THEN
        CREATE POLICY "Vendors can view payment proofs for their bookings"
        ON storage.objects FOR SELECT
        TO authenticated
        USING (
            bucket_id = 'payment-proofs' AND
            EXISTS (
                SELECT 1 FROM payments p
                JOIN bookings b ON b.id = p.booking_id
                WHERE p.payment_proof_url LIKE '%' || (storage.foldername(name))[2] || '%'
                AND b.vendor_id = auth.uid()
            )
        );
    END IF;

    -- Allow users to update their own payment proofs
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE schemaname = 'storage' 
        AND tablename = 'objects' 
        AND policyname = 'Users can update their own payment proofs'
    ) THEN
        CREATE POLICY "Users can update their own payment proofs"
        ON storage.objects FOR UPDATE
        TO authenticated
        USING (
            bucket_id = 'payment-proofs' AND
            (storage.foldername(name))[1] = auth.uid()::text
        );
    END IF;

    -- Allow users to delete their own payment proofs
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE schemaname = 'storage' 
        AND tablename = 'objects' 
        AND policyname = 'Users can delete their own payment proofs'
    ) THEN
        CREATE POLICY "Users can delete their own payment proofs"
        ON storage.objects FOR DELETE
        TO authenticated
        USING (
            bucket_id = 'payment-proofs' AND
            (storage.foldername(name))[1] = auth.uid()::text
        );
    END IF;
END $$;
