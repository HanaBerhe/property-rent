-- Migration: User Documents Storage and Profile Fields
-- Description: Add document storage bucket and profile fields for document URLs

-- Create storage bucket for user documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('user-documents', 'user-documents', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for user documents
CREATE POLICY "Users can upload their own documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'user-documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users can view their own documents"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'user-documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users can update their own documents"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'user-documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users can delete their own documents"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'user-documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Admin can view all documents
CREATE POLICY "Admins can view all documents"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'user-documents' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

-- Add document URL fields to profiles table
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS business_license_url TEXT,
ADD COLUMN IF NOT EXISTS tin_certificate_url TEXT,
ADD COLUMN IF NOT EXISTS id_card_url TEXT,
ADD COLUMN IF NOT EXISTS trade_license_url TEXT,
ADD COLUMN IF NOT EXISTS email_notifications BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS push_notifications BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS sms_notifications BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS marketing_emails BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS language VARCHAR(10) DEFAULT 'en';

-- Add comments
COMMENT ON COLUMN profiles.business_license_url IS 'URL to uploaded business license document';
COMMENT ON COLUMN profiles.tin_certificate_url IS 'URL to uploaded TIN certificate document';
COMMENT ON COLUMN profiles.id_card_url IS 'URL to uploaded ID card document';
COMMENT ON COLUMN profiles.trade_license_url IS 'URL to uploaded trade license document';
COMMENT ON COLUMN profiles.email_notifications IS 'User preference for email notifications';
COMMENT ON COLUMN profiles.push_notifications IS 'User preference for push notifications';
COMMENT ON COLUMN profiles.sms_notifications IS 'User preference for SMS notifications';
COMMENT ON COLUMN profiles.marketing_emails IS 'User preference for marketing emails';
COMMENT ON COLUMN profiles.language IS 'User preferred language (en, am)';
