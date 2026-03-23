-- Migration: 007_maintenance_performance_system.sql
-- Description: Add maintenance records and performance tracking system

-- ============================================
-- MAINTENANCE RECORDS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS maintenance_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  equipment_id UUID NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
  vendor_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Maintenance details
  maintenance_date DATE NOT NULL,
  maintenance_type TEXT NOT NULL, -- routine, repair, inspection, emergency, preventive
  description TEXT NOT NULL,
  cost DECIMAL(10, 2),
  
  -- Performed by
  performed_by TEXT,
  technician_name TEXT,
  vendor_name TEXT,
  vendor_contact TEXT,
  
  -- Equipment condition
  condition_before TEXT, -- excellent, good, fair, poor
  condition_after TEXT,
  
  -- Mileage/Hours
  mileage_at_maintenance INTEGER,
  hours_at_maintenance DECIMAL(10, 2),
  
  -- Next maintenance
  next_due_date DATE,
  next_due_mileage INTEGER,
  next_due_hours DECIMAL(10, 2),
  
  -- Parts replaced
  parts_replaced JSONB DEFAULT '[]',
  parts_cost DECIMAL(10, 2),
  labor_cost DECIMAL(10, 2),
  
  -- Status
  status TEXT DEFAULT 'completed', -- scheduled, in_progress, completed, cancelled
  
  -- Documents
  invoice_url TEXT,
  report_url TEXT,
  photos TEXT[] DEFAULT '{}',
  
  -- Notes
  notes TEXT,
  recommendations TEXT,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- PERFORMANCE RECORDS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS performance_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  equipment_id UUID NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
  vendor_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Performance data
  record_date DATE NOT NULL,
  shift_start_time TIME,
  shift_end_time TIME,
  hours_used DECIMAL(10, 2),
  
  -- Fuel and consumption
  fuel_consumed DECIMAL(10, 2), -- in liters
  fuel_cost DECIMAL(10, 2),
  distance_traveled DECIMAL(10, 2), -- in kilometers
  
  -- Location
  work_location TEXT,
  project_name TEXT,
  
  -- Operator
  operator_name TEXT,
  operator_license TEXT,
  
  -- Performance metrics
  efficiency_rating INTEGER CHECK (efficiency_rating >= 1 AND efficiency_rating <= 5),
  productivity_score DECIMAL(5, 2), -- percentage
  
  -- Work details
  work_type TEXT, -- excavation, hauling, lifting, etc.
  work_completed TEXT,
  materials_moved DECIMAL(10, 2), -- in tons or cubic meters
  
  -- Equipment condition
  equipment_condition TEXT, -- excellent, good, fair, poor
  issues_reported TEXT,
  
  -- Weather conditions
  weather_conditions TEXT,
  temperature DECIMAL(5, 2),
  
  -- Notes
  notes TEXT,
  supervisor_notes TEXT,
  
  -- Approval
  approved_by UUID REFERENCES profiles(id),
  approved_at TIMESTAMPTZ,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_maintenance_records_equipment ON maintenance_records(equipment_id);
CREATE INDEX idx_maintenance_records_vendor ON maintenance_records(vendor_id);
CREATE INDEX idx_maintenance_records_date ON maintenance_records(maintenance_date);
CREATE INDEX idx_maintenance_records_type ON maintenance_records(maintenance_type);
CREATE INDEX idx_maintenance_records_status ON maintenance_records(status);

CREATE INDEX idx_performance_records_equipment ON performance_records(equipment_id);
CREATE INDEX idx_performance_records_booking ON performance_records(booking_id);
CREATE INDEX idx_performance_records_vendor ON performance_records(vendor_id);
CREATE INDEX idx_performance_records_date ON performance_records(record_date);

-- Triggers for updated_at
CREATE TRIGGER update_maintenance_records_updated_at BEFORE UPDATE ON maintenance_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_performance_records_updated_at BEFORE UPDATE ON performance_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- RLS Policies for maintenance_records
ALTER TABLE maintenance_records ENABLE ROW LEVEL SECURITY;

-- Vendors can view their own maintenance records
CREATE POLICY "Vendors can view their maintenance records"
  ON maintenance_records FOR SELECT
  USING (auth.uid() = vendor_id);

-- Vendors can create maintenance records
CREATE POLICY "Vendors can create maintenance records"
  ON maintenance_records FOR INSERT
  WITH CHECK (auth.uid() = vendor_id);

-- Vendors can update their maintenance records
CREATE POLICY "Vendors can update maintenance records"
  ON maintenance_records FOR UPDATE
  USING (auth.uid() = vendor_id)
  WITH CHECK (auth.uid() = vendor_id);

-- Customers can view maintenance records for equipment they're renting
CREATE POLICY "Customers can view maintenance records for rented equipment"
  ON maintenance_records FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM bookings
      WHERE bookings.equipment_id = maintenance_records.equipment_id
      AND bookings.customer_id = auth.uid()
      AND bookings.status IN ('active', 'approved')
    )
  );

-- Admins can view all maintenance records
CREATE POLICY "Admins can view all maintenance records"
  ON maintenance_records FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for performance_records
ALTER TABLE performance_records ENABLE ROW LEVEL SECURITY;

-- Vendors can view their own performance records
CREATE POLICY "Vendors can view their performance records"
  ON performance_records FOR SELECT
  USING (auth.uid() = vendor_id);

-- Vendors can create performance records
CREATE POLICY "Vendors can create performance records"
  ON performance_records FOR INSERT
  WITH CHECK (auth.uid() = vendor_id);

-- Vendors can update their performance records
CREATE POLICY "Vendors can update performance records"
  ON performance_records FOR UPDATE
  USING (auth.uid() = vendor_id)
  WITH CHECK (auth.uid() = vendor_id);

-- Customers can view performance records for their bookings
CREATE POLICY "Customers can view performance records for their bookings"
  ON performance_records FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM bookings
      WHERE bookings.id = performance_records.booking_id
      AND bookings.customer_id = auth.uid()
    )
  );

-- Admins can view all performance records
CREATE POLICY "Admins can view all performance records"
  ON performance_records FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Admins can update all performance records
CREATE POLICY "Admins can update all performance records"
  ON performance_records FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Comments
COMMENT ON TABLE maintenance_records IS 'Maintenance and repair records for equipment';
COMMENT ON TABLE performance_records IS 'Daily performance and usage tracking for equipment';
COMMENT ON COLUMN maintenance_records.maintenance_type IS 'Type: routine, repair, inspection, emergency, preventive';
COMMENT ON COLUMN maintenance_records.status IS 'Status: scheduled, in_progress, completed, cancelled';
COMMENT ON COLUMN performance_records.efficiency_rating IS 'Equipment efficiency rating from 1 to 5';
