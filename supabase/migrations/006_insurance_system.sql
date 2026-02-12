-- Migration: 006_insurance_system.sql
-- Description: Add insurance policies and claims system

-- ============================================
-- INSURANCE POLICIES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS insurance_policies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  equipment_id UUID NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
  vendor_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Policy details
  policy_number TEXT UNIQUE NOT NULL,
  provider TEXT NOT NULL,
  coverage_amount DECIMAL(12, 2) NOT NULL,
  premium_amount DECIMAL(10, 2),
  deductible_amount DECIMAL(10, 2),
  
  -- Coverage details
  coverage_type TEXT, -- comprehensive, third_party, collision
  coverage_details JSONB DEFAULT '{}',
  
  -- Dates
  start_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  renewal_date DATE,
  
  -- Status
  status TEXT DEFAULT 'active', -- active, expired, cancelled, pending
  
  -- Documents
  policy_document_url TEXT,
  
  -- Contact
  agent_name TEXT,
  agent_phone TEXT,
  agent_email TEXT,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INSURANCE CLAIMS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS insurance_claims (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  policy_id UUID NOT NULL REFERENCES insurance_policies(id) ON DELETE CASCADE,
  equipment_id UUID NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
  claimant_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Claim details
  claim_number TEXT UNIQUE,
  claim_date DATE NOT NULL,
  incident_date DATE,
  incident_location TEXT,
  description TEXT NOT NULL,
  claim_amount DECIMAL(12, 2) NOT NULL,
  approved_amount DECIMAL(12, 2),
  
  -- Incident details
  incident_type TEXT, -- accident, theft, damage, breakdown
  police_report_number TEXT,
  witnesses JSONB DEFAULT '[]',
  
  -- Status
  status TEXT DEFAULT 'submitted', -- submitted, processing, approved, rejected, paid
  
  -- Documents
  evidence_urls TEXT[] DEFAULT '{}',
  police_report_url TEXT,
  repair_estimate_url TEXT,
  
  -- Processing
  processed_by UUID REFERENCES profiles(id),
  processed_at TIMESTAMPTZ,
  rejection_reason TEXT,
  admin_notes TEXT,
  
  -- Payment
  payment_date DATE,
  payment_method TEXT,
  payment_reference TEXT,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_insurance_policies_equipment ON insurance_policies(equipment_id);
CREATE INDEX idx_insurance_policies_vendor ON insurance_policies(vendor_id);
CREATE INDEX idx_insurance_policies_status ON insurance_policies(status);
CREATE INDEX idx_insurance_policies_expiry ON insurance_policies(expiry_date);

CREATE INDEX idx_insurance_claims_policy ON insurance_claims(policy_id);
CREATE INDEX idx_insurance_claims_equipment ON insurance_claims(equipment_id);
CREATE INDEX idx_insurance_claims_claimant ON insurance_claims(claimant_id);
CREATE INDEX idx_insurance_claims_status ON insurance_claims(status);

-- Triggers for updated_at
CREATE TRIGGER update_insurance_policies_updated_at BEFORE UPDATE ON insurance_policies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_insurance_claims_updated_at BEFORE UPDATE ON insurance_claims
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- RLS Policies for insurance_policies
ALTER TABLE insurance_policies ENABLE ROW LEVEL SECURITY;

-- Vendors can view their own policies
CREATE POLICY "Vendors can view their policies"
  ON insurance_policies FOR SELECT
  USING (auth.uid() = vendor_id);

-- Vendors can create policies
CREATE POLICY "Vendors can create policies"
  ON insurance_policies FOR INSERT
  WITH CHECK (auth.uid() = vendor_id);

-- Vendors can update their policies
CREATE POLICY "Vendors can update policies"
  ON insurance_policies FOR UPDATE
  USING (auth.uid() = vendor_id)
  WITH CHECK (auth.uid() = vendor_id);

-- Admins can view all policies
CREATE POLICY "Admins can view all policies"
  ON insurance_policies FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for insurance_claims
ALTER TABLE insurance_claims ENABLE ROW LEVEL SECURITY;

-- Claimants can view their own claims
CREATE POLICY "Claimants can view their claims"
  ON insurance_claims FOR SELECT
  USING (auth.uid() = claimant_id);

-- Policy owners can view claims on their policies
CREATE POLICY "Policy owners can view claims"
  ON insurance_claims FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM insurance_policies
      WHERE insurance_policies.id = insurance_claims.policy_id
      AND insurance_policies.vendor_id = auth.uid()
    )
  );

-- Claimants can create claims
CREATE POLICY "Claimants can create claims"
  ON insurance_claims FOR INSERT
  WITH CHECK (auth.uid() = claimant_id);

-- Claimants can update their claims (before processing)
CREATE POLICY "Claimants can update claims"
  ON insurance_claims FOR UPDATE
  USING (auth.uid() = claimant_id AND status = 'submitted')
  WITH CHECK (auth.uid() = claimant_id);

-- Admins can view all claims
CREATE POLICY "Admins can view all claims"
  ON insurance_claims FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Admins can update all claims
CREATE POLICY "Admins can update all claims"
  ON insurance_claims FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Comments
COMMENT ON TABLE insurance_policies IS 'Insurance policies for equipment';
COMMENT ON TABLE insurance_claims IS 'Insurance claims for incidents and damages';
COMMENT ON COLUMN insurance_policies.status IS 'Policy status: active, expired, cancelled, pending';
COMMENT ON COLUMN insurance_claims.status IS 'Claim status: submitted, processing, approved, rejected, paid';
