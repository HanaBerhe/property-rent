-- Migration: Corporate Documents Storage
-- Description: Add storage bucket for corporate account documents (registration, TIN certificates, etc.)

-- Create storage bucket for corporate documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('corporate-documents', 'corporate-documents', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for corporate documents
CREATE POLICY "Corporate users can upload their own documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'corporate-documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Corporate users can view their own documents"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'corporate-documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Corporate users can update their own documents"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'corporate-documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Corporate users can delete their own documents"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'corporate-documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Admins can view all corporate documents
CREATE POLICY "Admins can view all corporate documents"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'corporate-documents' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

-- Admins can manage all corporate documents
CREATE POLICY "Admins can manage all corporate documents"
ON storage.objects FOR ALL
TO authenticated
USING (
  bucket_id = 'corporate-documents' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

-- Add document URL fields to corporate_accounts table
ALTER TABLE corporate_accounts
ADD COLUMN IF NOT EXISTS registration_document_url TEXT,
ADD COLUMN IF NOT EXISTS tin_document_url TEXT;

-- Add comments
COMMENT ON COLUMN corporate_accounts.registration_document_url IS 'URL to uploaded company registration document';
COMMENT ON COLUMN corporate_accounts.tin_document_url IS 'URL to uploaded TIN certificate document';
