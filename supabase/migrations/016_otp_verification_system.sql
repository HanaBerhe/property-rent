-- ============================================
-- OTP VERIFICATION SYSTEM
-- Migration: 016_otp_verification_system.sql
-- Description: Enhanced registration with OTP verification
-- ============================================

-- OTP verification table
CREATE TABLE IF NOT EXISTS otp_verifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Contact information
    phone TEXT,
    email TEXT,
    
    -- OTP details
    otp_code TEXT NOT NULL,
    otp_hash TEXT NOT NULL, -- Hashed version for security
    
    -- Verification status
    is_verified BOOLEAN DEFAULT FALSE,
    verified_at TIMESTAMPTZ,
    
    -- Attempts tracking
    attempts INTEGER DEFAULT 0,
    max_attempts INTEGER DEFAULT 5,
    
    -- Expiry
    expires_at TIMESTAMPTZ NOT NULL,
    
    -- Metadata
    ip_address INET,
    user_agent TEXT,
    purpose TEXT DEFAULT 'registration', -- 'registration', 'login', 'password_reset'
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Ensure at least one contact method
    CONSTRAINT check_contact CHECK (phone IS NOT NULL OR email IS NOT NULL)
);

-- Indexes for OTP verifications
CREATE INDEX idx_otp_phone ON otp_verifications(phone) WHERE phone IS NOT NULL;
CREATE INDEX idx_otp_email ON otp_verifications(email) WHERE email IS NOT NULL;
CREATE INDEX idx_otp_expires ON otp_verifications(expires_at);
CREATE INDEX idx_otp_verified ON otp_verifications(is_verified);

-- Registration sessions table (temporary data before account creation)
CREATE TABLE IF NOT EXISTS registration_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Contact information
    phone TEXT,
    email TEXT,
    
    -- User data (stored temporarily until OTP verified)
    full_name TEXT NOT NULL,
    role user_role NOT NULL DEFAULT 'customer',
    
    -- Additional data (JSON for flexibility)
    additional_data JSONB DEFAULT '{}',
    
    -- Session status
    is_completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMPTZ,
    
    -- OTP reference
    otp_verification_id UUID REFERENCES otp_verifications(id) ON DELETE CASCADE,
    
    -- Expiry (sessions expire after 30 minutes)
    expires_at TIMESTAMPTZ NOT NULL DEFAULT NOW() + INTERVAL '30 minutes',
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT check_reg_contact CHECK (phone IS NOT NULL OR email IS NOT NULL)
);

-- Indexes for registration sessions
CREATE INDEX idx_reg_session_phone ON registration_sessions(phone) WHERE phone IS NOT NULL;
CREATE INDEX idx_reg_session_email ON registration_sessions(email) WHERE email IS NOT NULL;
CREATE INDEX idx_reg_session_expires ON registration_sessions(expires_at);
CREATE INDEX idx_reg_session_completed ON registration_sessions(is_completed);

-- Function to clean up expired OTP records
CREATE OR REPLACE FUNCTION cleanup_expired_otps()
RETURNS void AS $$
BEGIN
    DELETE FROM otp_verifications 
    WHERE expires_at < NOW() 
    AND is_verified = FALSE;
    
    DELETE FROM registration_sessions 
    WHERE expires_at < NOW() 
    AND is_completed = FALSE;
END;
$$ LANGUAGE plpgsql;

-- Function to generate OTP code
CREATE OR REPLACE FUNCTION generate_otp_code()
RETURNS TEXT AS $$
BEGIN
    RETURN LPAD(FLOOR(RANDOM() * 1000000)::TEXT, 6, '0');
END;
$$ LANGUAGE plpgsql;

-- Function to verify OTP
CREATE OR REPLACE FUNCTION verify_otp(
    p_contact TEXT,
    p_otp_code TEXT,
    p_purpose TEXT DEFAULT 'registration'
)
RETURNS TABLE (
    success BOOLEAN,
    message TEXT,
    session_id UUID
) AS $$
DECLARE
    v_otp_record RECORD;
    v_session_id UUID;
BEGIN
    -- Find the most recent OTP for this contact
    SELECT * INTO v_otp_record
    FROM otp_verifications
    WHERE (phone = p_contact OR email = p_contact)
    AND purpose = p_purpose
    AND is_verified = FALSE
    AND expires_at > NOW()
    ORDER BY created_at DESC
    LIMIT 1;
    
    -- Check if OTP exists
    IF v_otp_record IS NULL THEN
        RETURN QUERY SELECT FALSE, 'OTP not found or expired'::TEXT, NULL::UUID;
        RETURN;
    END IF;
    
    -- Check attempts
    IF v_otp_record.attempts >= v_otp_record.max_attempts THEN
        RETURN QUERY SELECT FALSE, 'Maximum verification attempts exceeded'::TEXT, NULL::UUID;
        RETURN;
    END IF;
    
    -- Increment attempts
    UPDATE otp_verifications
    SET attempts = attempts + 1
    WHERE id = v_otp_record.id;
    
    -- Verify OTP code
    IF v_otp_record.otp_code = p_otp_code THEN
        -- Mark as verified
        UPDATE otp_verifications
        SET is_verified = TRUE,
            verified_at = NOW()
        WHERE id = v_otp_record.id;
        
        -- Get associated registration session if exists
        SELECT id INTO v_session_id
        FROM registration_sessions
        WHERE otp_verification_id = v_otp_record.id
        AND is_completed = FALSE
        LIMIT 1;
        
        RETURN QUERY SELECT TRUE, 'OTP verified successfully'::TEXT, v_session_id;
    ELSE
        RETURN QUERY SELECT FALSE, 'Invalid OTP code'::TEXT, NULL::UUID;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to resend OTP
CREATE OR REPLACE FUNCTION resend_otp(
    p_contact TEXT,
    p_purpose TEXT DEFAULT 'registration'
)
RETURNS TABLE (
    success BOOLEAN,
    message TEXT,
    otp_code TEXT
) AS $$
DECLARE
    v_new_otp TEXT;
    v_existing_otp RECORD;
BEGIN
    -- Check for recent OTP (within last 60 seconds)
    SELECT * INTO v_existing_otp
    FROM otp_verifications
    WHERE (phone = p_contact OR email = p_contact)
    AND purpose = p_purpose
    AND created_at > NOW() - INTERVAL '60 seconds'
    ORDER BY created_at DESC
    LIMIT 1;
    
    IF v_existing_otp IS NOT NULL THEN
        RETURN QUERY SELECT FALSE, 'Please wait before requesting a new OTP'::TEXT, NULL::TEXT;
        RETURN;
    END IF;
    
    -- Generate new OTP
    v_new_otp := generate_otp_code();
    
    -- Insert new OTP record
    INSERT INTO otp_verifications (
        phone,
        email,
        otp_code,
        otp_hash,
        expires_at,
        purpose
    ) VALUES (
        CASE WHEN p_contact LIKE '%@%' THEN NULL ELSE p_contact END,
        CASE WHEN p_contact LIKE '%@%' THEN p_contact ELSE NULL END,
        v_new_otp,
        md5(v_new_otp),
        NOW() + INTERVAL '10 minutes',
        p_purpose
    );
    
    RETURN QUERY SELECT TRUE, 'OTP sent successfully'::TEXT, v_new_otp;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update registration_sessions updated_at
CREATE TRIGGER update_registration_sessions_updated_at 
BEFORE UPDATE ON registration_sessions
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- RLS Policies for otp_verifications (admin only)
ALTER TABLE otp_verifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view all OTP records"
ON otp_verifications FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
);

-- RLS Policies for registration_sessions (admin only)
ALTER TABLE registration_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view all registration sessions"
ON registration_sessions FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
);

-- Comments
COMMENT ON TABLE otp_verifications IS 'OTP codes for phone/email verification';
COMMENT ON TABLE registration_sessions IS 'Temporary storage for registration data before OTP verification';
COMMENT ON FUNCTION verify_otp IS 'Verify OTP code and return session ID if valid';
COMMENT ON FUNCTION resend_otp IS 'Generate and send new OTP code';
COMMENT ON FUNCTION cleanup_expired_otps IS 'Clean up expired OTP records and sessions';

