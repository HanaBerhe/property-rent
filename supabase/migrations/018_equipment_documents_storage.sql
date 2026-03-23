-- Migration: Equipment Documents Storage
-- Description: Add storage bucket for equipment ownership documents, registration, insurance, etc.
-- Date: 2024

-- Create storage bucket for equipment documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('equipment-documents', 'equipment-documents', true)
ON CONFLICT (id) DO NOTHING;

-- Note: If policies already exist, you can skip this migration
-- The bucket is the most important part. Policies can be managed via Supabase Dashboard.

-- Storage policies for equipment-documents bucket
DO $$ 
BEGIN
    -- Allow authenticated vendors to upload their equipment documents
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE schemaname = 'storage' 
        AND tablename = 'objects' 
        AND policyname = 'Vendors can upload equipment documents'
    ) THEN
        CREATE POLICY "Vendors can upload equipment documents"
        ON storage.objects FOR INSERT
        TO authenticated
        WITH CHECK (
            bucket_id = 'equipment-documents' AND
            (storage.foldername(name))[1] = auth.uid()::text
        );
    END IF;

    -- Allow users to view their own equipment documents
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE schemaname = 'storage' 
        AND tablename = 'objects' 
        AND policyname = 'Users can view their own equipment documents'
    ) THEN
        CREATE POLICY "Users can view their own equipment documents"
        ON storage.objects FOR SELECT
        TO authenticated
        USING (
            bucket_id = 'equipment-documents' AND
            (storage.foldername(name))[1] = auth.uid()::text
        );
    END IF;

    -- Allow admins to view all equipment documents
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE schemaname = 'storage' 
        AND tablename = 'objects' 
        AND policyname = 'Admins can view all equipment documents'
    ) THEN
        CREATE POLICY "Admins can view all equipment documents"
        ON storage.objects FOR SELECT
        TO authenticated
        USING (
            bucket_id = 'equipment-documents' AND
            EXISTS (
                SELECT 1 FROM profiles
                WHERE profiles.id = auth.uid()
                AND profiles.role = 'admin'
            )
        );
    END IF;

    -- Allow users to update their own equipment documents
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE schemaname = 'storage' 
        AND tablename = 'objects' 
        AND policyname = 'Users can update their own equipment documents'
    ) THEN
        CREATE POLICY "Users can update their own equipment documents"
        ON storage.objects FOR UPDATE
        TO authenticated
        USING (
            bucket_id = 'equipment-documents' AND
            (storage.foldername(name))[1] = auth.uid()::text
        );
    END IF;

    -- Allow users to delete their own equipment documents
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE schemaname = 'storage' 
        AND tablename = 'objects' 
        AND policyname = 'Users can delete their own equipment documents'
    ) THEN
        CREATE POLICY "Users can delete their own equipment documents"
        ON storage.objects FOR DELETE
        TO authenticated
        USING (
            bucket_id = 'equipment-documents' AND
            (storage.foldername(name))[1] = auth.uid()::text
        );
    END IF;
END $$;
