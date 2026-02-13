# Design Document: Admin Dashboard Fixes

## Overview

This design addresses comprehensive fixes for the admin dashboard navigation system, backend service completeness, database RLS policies, and frontend-backend integration. The solution ensures all nine admin navigation items work correctly, all backend functions exist and are properly called, all database tables have appropriate RLS policies for admin access, and data flows correctly from database through backend to frontend.

## Architecture

### System Components

1. **Navigation Layer** (React Navigation)
   - AdminDashboardStack: Contains AdminDashboard, AdminGuide, UserManagement, AuditLog, AdminDisputes
   - Tab Navigator: Contains 9 tabs for major admin sections
   - Navigation handlers in AdminDashboardScreen

2. **Backend Service Layer** (admin.service.js)
   - Existing functions: User management, equipment verification, statistics, audit logs
   - New functions needed: Contract management, insurance management, machinery tracking, payment oversight, dispute resolution

3. **Database Layer** (Supabase PostgreSQL)
   - Existing tables: profiles, equipment, contracts, insurance_policies, insurance_claims, maintenance_records, performance_records, payments, disputes, audit_logs, bookings
   - RLS policies: Need admin policies for equipment, payments, disputes, bookings

4. **Frontend Screen Layer**
   - Existing screens: AdminDashboardScreen, UserManagementScreen, AuditLogScreen, AdminDisputesScreen
   - Screens in other tabs: PropertiesScreen, ContractListScreen, InsuranceListScreen, MachineryListScreen, PaymentListScreen, ReportsScreen

## Components and Interfaces

### Navigation Structure

```javascript
// AdminDashboardScreen navigation handler
const handleNavigate = (action) => {
  if (action.tab) {
    // Navigate to tab first, then to screen within that tab
    navigation.navigate(action.tab, { screen: action.screen });
  } else {
    // Navigate within current stack
    navigation.navigate(action.screen);
  }
};

// Navigation actions configuration
const adminActions = [
  { id: 'users', tab: 'UserManagementTab', screen: 'UserManagement' },
  { id: 'equipment', tab: 'PropertiesTab', screen: 'Properties' },
  { id: 'disputes', screen: 'AdminDisputes' }, // In AdminDashboardStack
  { id: 'contracts', tab: 'ContractsTab', screen: 'ContractList' },
  { id: 'insurance', tab: 'ContractsTab', screen: 'InsuranceList' },
  { id: 'machinery', tab: 'MachineryTab', screen: 'MachineryList' },
  { id: 'payments', tab: 'PaymentsTab', screen: 'PaymentList' },
  { id: 'reports', tab: 'ReportsTab', screen: 'Reports' },
  { id: 'audit', screen: 'AuditLog' }, // In AdminDashboardStack
];
```

### Backend Service Interface

```javascript
// admin.service.js - New functions to add

// Contract Management
export const getAllContracts = async (filters = {}) => {
  // Returns: { success, contracts, error }
};

export const updateContractStatus = async (contractId, status, adminId, notes) => {
  // Returns: { success, contract, error }
};

// Insurance Management
export const getAllInsurancePolicies = async (filters = {}) => {
  // Returns: { success, policies, error }
};

export const getAllInsuranceClaims = async (filters = {}) => {
  // Returns: { success, claims, error }
};

export const updateClaimStatus = async (claimId, status, adminId, notes) => {
  // Returns: { success, claim, error }
};

// Machinery Tracking
export const getAllMachineryRecords = async (filters = {}) => {
  // Returns: { success, records, error }
};

// Payment Oversight
export const getAllPayments = async (filters = {}) => {
  // Returns: { success, payments, error }
};

export const updatePaymentStatus = async (paymentId, status, adminId, notes) => {
  // Returns: { success, payment, error }
};

// Dispute Resolution
export const getAllDisputes = async (filters = {}) => {
  // Returns: { success, disputes, error }
};

export const updateDisputeStatus = async (disputeId, status, adminId, notes) => {
  // Returns: { success, dispute, error }
};

export const assignDisputeResolver = async (disputeId, resolverId) => {
  // Returns: { success, dispute, error }
};
```

### Database RLS Policies

```sql
-- Equipment table admin policies
CREATE POLICY "Admins can view all equipment"
  ON equipment FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update all equipment"
  ON equipment FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Payments table admin policies
CREATE POLICY "Admins can view all payments"
  ON payments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update all payments"
  ON payments FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Disputes table admin policies
CREATE POLICY "Admins can view all disputes"
  ON disputes FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update all disputes"
  ON disputes FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Bookings table admin policies
CREATE POLICY "Admins can view all bookings"
  ON bookings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update all bookings"
  ON bookings FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );
```

## Data Models

### Backend Service Response Format

All backend service functions follow this consistent response format:

```javascript
// Success response
{
  success: true,
  data: { /* result data */ },
  message: "Operation completed successfully"
}

// Error response
{
  success: false,
  error: "Error message describing what went wrong"
}
```

### Filter Objects

```javascript
// Contract filters
{
  status: 'active' | 'completed' | 'cancelled',
  lesseeId: UUID,
  lessorId: UUID,
  startDate: ISO8601,
  endDate: ISO8601
}

// Insurance filters
{
  status: 'active' | 'expired' | 'cancelled',
  vendorId: UUID,
  equipmentId: UUID
}

// Payment filters
{
  status: 'pending' | 'completed' | 'failed',
  payerId: UUID,
  receiverId: UUID,
  startDate: ISO8601,
  endDate: ISO8601
}

// Dispute filters
{
  status: 'open' | 'in_progress' | 'resolved' | 'closed',
  raisedBy: UUID,
  category: string
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Property 1: Navigation consistency
*For any* admin action with a tab parameter, calling handleNavigate should result in navigation.navigate being called with both tab and screen parameters
**Validates: Requirements 1.1, 1.2, 1.4, 1.5, 1.6, 1.7, 1.8**

Property 2: Navigation stack consistency
*For any* admin action without a tab parameter, calling handleNavigate should result in navigation.navigate being called with only the screen parameter
**Validates: Requirements 1.3, 1.9**

Property 3: Backend service response format
*For any* backend service function call, the response should contain a success boolean field and either a data field (on success) or an error field (on failure)
**Validates: Requirements 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9**

Property 4: RLS policy admin check
*For any* admin RLS policy, the policy should verify that auth.uid() matches a profile with role = 'admin'
**Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 3.10, 3.11, 3.12**

Property 5: Frontend error handling
*For any* backend service call that returns success: false, the frontend screen should display an error message to the user
**Validates: Requirements 8.1, 8.2, 8.3, 8.4, 8.5**

Property 6: Admin role verification
*For any* admin screen component, the component should verify userInfo.role === 'admin' before rendering admin functionality
**Validates: Requirements 9.1, 9.2, 9.3**

Property 7: Data flow completeness
*For any* admin operation, data should flow from database table through backend service to screen component without interruption
**Validates: Requirements 6.1, 6.2, 6.3**

## Error Handling

### Frontend Error Handling

All admin screens should implement consistent error handling:

```javascript
const [error, setError] = useState(null);
const [loading, setLoading] = useState(false);

const performAdminOperation = async () => {
  try {
    setLoading(true);
    setError(null);
    
    const result = await adminService.someFunction();
    
    if (!result.success) {
      setError(result.error);
      return;
    }
    
    // Handle success
  } catch (err) {
    setError(err.message || 'An unexpected error occurred');
  } finally {
    setLoading(false);
  }
};

// Display error to user
{error && (
  <View style={styles.errorContainer}>
    <Text style={styles.errorText}>{error}</Text>
  </View>
)}
```

### Backend Error Handling

All backend service functions should implement consistent error handling:

```javascript
export const someAdminFunction = async (params) => {
  try {
    // Verify admin role
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', auth.uid())
      .single();
    
    if (profile?.role !== 'admin') {
      return {
        success: false,
        error: 'Unauthorized: Admin access required'
      };
    }
    
    // Perform operation
    const { data, error } = await supabase
      .from('some_table')
      .select('*');
    
    if (error) throw error;
    
    return {
      success: true,
      data: data,
      message: 'Operation completed successfully'
    };
  } catch (error) {
    console.error('Admin operation error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};
```

### Database Error Handling

RLS policies should provide clear error messages when access is denied:

```sql
-- The RLS policy will automatically return no rows or prevent updates
-- The backend service should check for empty results and return appropriate errors
```

## Testing Strategy

### Unit Testing

Unit tests should verify:
- Navigation handler logic with different action configurations
- Backend service function response formats
- Error handling in frontend components
- Admin role verification logic
- Filter object construction and validation

### Property-Based Testing

Property tests should verify:
- Navigation consistency across all admin actions (Property 1, 2)
- Backend service response format consistency (Property 3)
- RLS policy admin verification (Property 4)
- Frontend error handling for all error scenarios (Property 5)
- Admin role verification across all screens (Property 6)
- Data flow completeness for all operations (Property 7)

Each property test should run a minimum of 100 iterations with randomized inputs.

### Integration Testing

Integration tests should verify:
- Complete navigation flows from AdminDashboard to each admin section
- End-to-end data flow from database through backend to frontend
- RLS policy enforcement with admin and non-admin users
- Error propagation from database through backend to frontend
- All nine navigation items working correctly

### Manual Testing Checklist

- [ ] Click each of the 9 admin navigation items and verify correct screen loads
- [ ] Verify admin role check prevents non-admin access
- [ ] Test each backend service function with valid and invalid inputs
- [ ] Verify RLS policies allow admin access and deny non-admin access
- [ ] Test error handling by simulating network failures
- [ ] Verify all screens display loading states and error messages correctly
