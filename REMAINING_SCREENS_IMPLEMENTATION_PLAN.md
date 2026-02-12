# Remaining Screens Implementation Plan

## Status: 20/38 Screens Completed (53%)

### ✅ COMPLETED SCREENS (20/38)

1. HeroScreen.js
2. LoginScreen.js
3. ForgotPasswordScreen.js
4. ResetPasswordScreen.js
5. WelcomeScreen.js
6. EquipmentBrowseScreen.js
7. EquipmentDetailsScreen.js
8. ProfileScreen.js
9. BookingsScreen.js
10. DashboardScreen.js
11. PropertiesScreen.js
12. PropertyDetailsScreen.js
13. AddPropertyScreen.js
14. PaymentListScreen.js
15. NotificationsListScreen.js
16. AdminDashboardScreen.js
17. UserManagementScreen.js
18. AuditLogScreen.js
19. AdminGuideScreen.js
20. PaymentDetailsScreen.js
21. EmailVerificationScreen.js

---

## ❌ REMAINING SCREENS TO ENHANCE (18/38)

### Contract Screens (3) - NEED DATABASE TABLES
**Status**: These screens use Redux mock data. Need to create database tables.

1. **ContractListScreen.js**
   - Current: Uses Redux `contracts` slice
   - Needed: Create `contracts` table in database
   - Fields: id, lessee_id, lessor_id, equipment_id, start_date, end_date, total_amount, status, terms, created_at, updated_at
   - UI Enhancement: Orange accent, LinearGradient header, proper mobile layout

2. **ContractDetailsScreen.js**
   - Current: Uses Redux `contracts` slice
   - Needed: Connect to `contracts` table with joins to profiles and equipment
   - UI Enhancement: Status badges, document viewer, action buttons

3. **CreateContractScreen.js**
   - Current: Uses Redux dispatch
   - Needed: Insert into `contracts` table via Supabase
   - UI Enhancement: Form validation, step-by-step wizard

### Dispute Screens (3) - ALREADY IN DATABASE
**Status**: Database table exists, just need UI enhancement

4. **DisputesListScreen.js**
   - Database: `disputes` table exists
   - Enhancement: Connect to Supabase, add filters, orange accent colors

5. **DisputeDetailsScreen.js**
   - Database: `disputes` table exists
   - Enhancement: Real-time comments, status updates via Supabase

6. **AdminDisputesScreen.js**
   - Database: `disputes` table exists
   - Enhancement: Admin-only view, escalation management

### Insurance Screens (3) - NEED DATABASE TABLES
**Status**: These screens use Redux mock data. Need to create database tables.

7. **InsuranceListScreen.js**
   - Current: Uses Redux `machinery` slice with insurance property
   - Needed: Create `insurance_policies` table
   - Fields: id, equipment_id, policy_number, provider, expiry_date, coverage_amount, status, created_at

8. **InsuranceDetailsScreen.js**
   - Current: Uses Redux `machinery` slice
   - Needed: Connect to `insurance_policies` and `insurance_claims` tables
   - UI Enhancement: Policy details, claims list

9. **AddClaimScreen.js**
   - Current: Uses Redux dispatch
   - Needed: Create `insurance_claims` table
   - Fields: id, policy_id, equipment_id, claim_date, description, amount, status, created_at

### Machinery Screens (4) - NEED DATABASE TABLES
**Status**: These screens use Redux mock data. Need to create database tables.

10. **MachineryListScreen.js**
    - Current: Uses Redux `machinery` slice
    - Needed: Use existing `equipment` table (already exists!)
    - Enhancement: Just connect to equipment table with proper filters

11. **MachineryDetailsScreen.js**
    - Current: Uses Redux `machinery` slice
    - Needed: Connect to `equipment` table with maintenance/performance data
    - Enhancement: Detailed equipment view with history

12. **AddMaintenanceScreen.js**
    - Current: Uses Redux dispatch
    - Needed: Create `maintenance_records` table
    - Fields: id, equipment_id, maintenance_date, type, description, cost, performed_by, next_due_date, created_at

13. **AddPerformanceScreen.js**
    - Current: Uses Redux dispatch
    - Needed: Create `performance_records` table
    - Fields: id, equipment_id, booking_id, date, hours_used, fuel_consumed, distance_traveled, notes, created_at

### Report Screens (4) - NEED IMPLEMENTATION
**Status**: These screens need to query existing data and generate reports

14. **ReportsScreen.js**
    - Purpose: Main reports dashboard
    - Data: Aggregate data from bookings, payments, equipment
    - Enhancement: Charts, filters, export options

15. **PaymentHistoryReport.js**
    - Purpose: Payment history report
    - Data: Query `payments` table with filters
    - Enhancement: Date range, status filters, totals

16. **PerformanceSheetReport.js**
    - Purpose: Equipment performance report
    - Data: Query `performance_records` table (to be created)
    - Enhancement: Equipment-wise performance metrics

17. **WorkingHoursReport.js**
    - Purpose: Equipment working hours report
    - Data: Query `bookings` and `performance_records` tables
    - Enhancement: Time-based analytics, utilization rates

---

## DATABASE MIGRATIONS NEEDED

### Migration 1: Contracts System
```sql
CREATE TABLE contracts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lessee_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  lessor_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  equipment_id UUID NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
  
  -- Contract details
  contract_number TEXT UNIQUE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  total_amount DECIMAL(12, 2) NOT NULL,
  
  -- Status
  status TEXT DEFAULT 'draft', -- draft, pending_signature, signed, active, completed, terminated
  
  -- Terms and conditions
  terms JSONB DEFAULT '{}',
  payment_terms TEXT,
  
  -- Signatures
  lessee_signature TEXT,
  lessor_signature TEXT,
  signed_at TIMESTAMPTZ,
  
  -- Documents
  documents TEXT[] DEFAULT '{}',
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_contracts_lessee ON contracts(lessee_id);
CREATE INDEX idx_contracts_lessor ON contracts(lessor_id);
CREATE INDEX idx_contracts_equipment ON contracts(equipment_id);
CREATE INDEX idx_contracts_status ON contracts(status);
```

### Migration 2: Insurance System
```sql
CREATE TABLE insurance_policies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  equipment_id UUID NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
  
  -- Policy details
  policy_number TEXT UNIQUE NOT NULL,
  provider TEXT NOT NULL,
  coverage_amount DECIMAL(12, 2) NOT NULL,
  premium_amount DECIMAL(10, 2),
  
  -- Dates
  start_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  
  -- Status
  status TEXT DEFAULT 'active', -- active, expired, cancelled
  
  -- Documents
  policy_document_url TEXT,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE insurance_claims (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  policy_id UUID NOT NULL REFERENCES insurance_policies(id) ON DELETE CASCADE,
  equipment_id UUID NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
  
  -- Claim details
  claim_number TEXT UNIQUE,
  claim_date DATE NOT NULL,
  incident_date DATE,
  description TEXT NOT NULL,
  claim_amount DECIMAL(12, 2) NOT NULL,
  approved_amount DECIMAL(12, 2),
  
  -- Status
  status TEXT DEFAULT 'submitted', -- submitted, processing, approved, rejected, paid
  
  -- Documents
  evidence_urls TEXT[] DEFAULT '{}',
  
  -- Processing
  processed_by UUID REFERENCES profiles(id),
  processed_at TIMESTAMPTZ,
  rejection_reason TEXT,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_insurance_policies_equipment ON insurance_policies(equipment_id);
CREATE INDEX idx_insurance_claims_policy ON insurance_claims(policy_id);
CREATE INDEX idx_insurance_claims_equipment ON insurance_claims(equipment_id);
```

### Migration 3: Maintenance & Performance System
```sql
CREATE TABLE maintenance_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  equipment_id UUID NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
  
  -- Maintenance details
  maintenance_date DATE NOT NULL,
  maintenance_type TEXT NOT NULL, -- routine, repair, inspection, emergency
  description TEXT NOT NULL,
  cost DECIMAL(10, 2),
  
  -- Performed by
  performed_by TEXT,
  vendor_name TEXT,
  
  -- Next maintenance
  next_due_date DATE,
  next_due_mileage INTEGER,
  
  -- Parts replaced
  parts_replaced JSONB DEFAULT '[]',
  
  -- Documents
  invoice_url TEXT,
  report_url TEXT,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE performance_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  equipment_id UUID NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
  
  -- Performance data
  record_date DATE NOT NULL,
  hours_used DECIMAL(10, 2),
  fuel_consumed DECIMAL(10, 2),
  distance_traveled DECIMAL(10, 2),
  
  -- Operator
  operator_name TEXT,
  
  -- Performance metrics
  efficiency_rating INTEGER CHECK (efficiency_rating >= 1 AND efficiency_rating <= 5),
  notes TEXT,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_maintenance_records_equipment ON maintenance_records(equipment_id);
CREATE INDEX idx_maintenance_records_date ON maintenance_records(maintenance_date);
CREATE INDEX idx_performance_records_equipment ON performance_records(equipment_id);
CREATE INDEX idx_performance_records_booking ON performance_records(booking_id);
CREATE INDEX idx_performance_records_date ON performance_records(record_date);
```

---

## IMPLEMENTATION PRIORITY

### Phase 1: Complete Existing Database Tables (Disputes)
- Enhance DisputesListScreen.js
- Enhance DisputeDetailsScreen.js
- Enhance AdminDisputesScreen.js

### Phase 2: Machinery = Equipment (Reuse Existing)
- MachineryListScreen.js → Use `equipment` table
- MachineryDetailsScreen.js → Use `equipment` table

### Phase 3: Create New Tables & Screens
- Run Migration 1 (Contracts)
- Enhance Contract screens
- Run Migration 2 (Insurance)
- Enhance Insurance screens
- Run Migration 3 (Maintenance & Performance)
- Enhance Maintenance/Performance screens

### Phase 4: Reports (Use Existing Data)
- ReportsScreen.js
- PaymentHistoryReport.js
- PerformanceSheetReport.js (after Migration 3)
- WorkingHoursReport.js (after Migration 3)

---

## NEXT STEPS

1. **Review this plan** - Confirm the database structure
2. **Run migrations** - Execute SQL migrations in Supabase
3. **Complete remaining screens** - Enhance UI and connect to database
4. **Test all screens** - Verify database connections work
5. **Update RLS policies** - Ensure proper security

---

## NOTES

- All screens will use orange accent (#FF9800)
- All screens will have LinearGradient headers
- All screens will be mobile-optimized
- All screens will connect to real Supabase database
- No Redux mock data - everything from database
