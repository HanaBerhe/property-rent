-- Fix phone column to be nullable
-- Migration: 004_fix_phone_nullable.sql

-- Make phone column nullable in profiles table
ALTER TABLE profiles ALTER COLUMN phone DROP NOT NULL;

-- Update existing profiles with null phone to empty string if needed
-- (Optional - only if you want to keep some data consistency)
