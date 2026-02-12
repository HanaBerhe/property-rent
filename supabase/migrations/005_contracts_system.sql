-- Migration: 005_contracts_system.sql
-- Description: Add contracts system for equipment rental agreements

-- ============================================
-- CONTRACTS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS contracts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lessee_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  lessor_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  equipment_id UUID NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
  
  -- Contract details
  contract_number TEXT UNIQUE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  total_amount DECIMAL(12, 2) NOT NULL,
  monthly_payment DECIMAL(12, 2),
  
  -- Status
  status TEXT DEFAULT 'draft', -- draft, pending_signature, signed, active, completed, terminated
  
  -- Terms and conditions
  terms JSONB DEFAULT '{}',
  payment_terms TEXT,
  withholding_tax_percent DECIMAL(5, 2) DEFAULT 0,
  
  -- Machinery details (denormalized for contract record)
  machinery_type TEXT,
  plate_number TEXT,
  engine_number TEXT,
  insurance_status TEXT,
  replacement_machinery TEXT,
  
  -- Party representatives
  lessee_company_name TEXT,
  lessor_company_name TEXT,
  lessee_rep_name TEXT,
  lessor_rep_name TEXT,
  date_of_agreement DATE,
  
  -- Signatures
  lessee_signature TEXT,
  lessor_signature TEXT,
  signed_at TIMESTAMPTZ,
  
  -- Documents
  documents TEXT[] DEFAULT '{}',
  original_agreement_url TEXT,
  id_card_url TEXT,
  ownership_license_url TEXT,
  delegation_letter_url TEXT,
  
  -- Performance tracking
  performance_sheet_payment_basis TEXT, -- hours_used, days_used, distance
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_contracts_lessee ON contracts(lessee_id);
CREATE INDEX idx_contracts_lessor ON contracts(lessor_id);
CREATE INDEX idx_contracts_equipment ON contracts(equipment_id);
CREATE INDEX idx_contracts_status ON contracts(status);
CREATE INDEX idx_contracts_dates ON contracts(start_date, end_date);

-- Trigger for updated_at
CREATE TRIGGER update_contracts_updated_at BEFORE UPDATE ON contracts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- RLS Policies
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;

-- Lessees can view their own contracts
CREATE POLICY "Lessees can view their contracts"
  ON contracts FOR SELECT
  USING (auth.uid() = lessee_id);

-- Lessors can view their own contracts
CREATE POLICY "Lessors can view their contracts"
  ON contracts FOR SELECT
  USING (auth.uid() = lessor_id);

-- Lessors can create contracts
CREATE POLICY "Lessors can create contracts"
  ON contracts FOR INSERT
  WITH CHECK (auth.uid() = lessor_id);

-- Lessees can sign contracts (update signature)
CREATE POLICY "Lessees can sign contracts"
  ON contracts FOR UPDATE
  USING (auth.uid() = lessee_id)
  WITH CHECK (auth.uid() = lessee_id);

-- Lessors can update their contracts
CREATE POLICY "Lessors can update contracts"
  ON contracts FOR UPDATE
  USING (auth.uid() = lessor_id)
  WITH CHECK (auth.uid() = lessor_id);

-- Admins can view all contracts
CREATE POLICY "Admins can view all contracts"
  ON contracts FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Admins can update all contracts
CREATE POLICY "Admins can update all contracts"
  ON contracts FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Comments
COMMENT ON TABLE contracts IS 'Equipment rental contracts between lessees and lessors';
COMMENT ON COLUMN contracts.status IS 'Contract status: draft, pending_signature, signed, active, completed, terminated';
COMMENT ON COLUMN contracts.performance_sheet_payment_basis IS 'Basis for performance-based payments: hours_used, days_used, distance';
