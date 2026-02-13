# Requirements Document

## Introduction

The admin dashboard navigation system requires comprehensive fixes to ensure all navigation paths are correct, backend services support all admin operations, database tables have proper RLS policies, and frontend screens properly integrate with backend services. This feature addresses broken navigation flows, missing backend functions, incomplete RLS policies, and data flow issues across the admin dashboard.

## Glossary

- **Admin_Dashboard**: The main administrative interface providing access to all admin functions
- **Navigation_Stack**: React Navigation stack containing admin screens
- **Backend_Service**: The admin.service.js file providing API functions for admin operations
- **RLS_Policy**: Row Level Security policy controlling database access permissions
- **Tab_Navigator**: React Navigation tab bar for switching between major admin sections
- **Screen_Component**: React Native screen component displaying admin functionality
- **Database_Table**: Supabase PostgreSQL table storing application data

## Requirements

### Requirement 1: Navigation Path Verification

**User Story:** As an administrator, I want all dashboard navigation items to work correctly, so that I can access all admin functions without errors.

#### Acceptance Criteria

1. WHEN an admin clicks "User Management", THE Navigation_Stack SHALL navigate to UserManagementTab/UserManagement
2. WHEN an admin clicks "Equipment Management", THE Navigation_Stack SHALL navigate to PropertiesTab/Properties
3. WHEN an admin clicks "Dispute Resolution", THE Navigation_Stack SHALL navigate to AdminDisputes within AdminDashboardStack
4. WHEN an admin clicks "Contract Management", THE Navigation_Stack SHALL navigate to ContractsTab/ContractList
5. WHEN an admin clicks "Insurance Management", THE Navigation_Stack SHALL navigate to ContractsTab/InsuranceList
6. WHEN an admin clicks "Machinery Tracking", THE Navigation_Stack SHALL navigate to MachineryTab/MachineryList
7. WHEN an admin clicks "Payment Oversight", THE Navigation_Stack SHALL navigate to PaymentsTab/PaymentList
8. WHEN an admin clicks "System Reports", THE Navigation_Stack SHALL navigate to ReportsTab/Reports
9. WHEN an admin clicks "Audit Logs", THE Navigation_Stack SHALL navigate to AuditLog within AdminDashboardStack

### Requirement 2: Backend Service Completeness

**User Story:** As a developer, I want the admin backend service to provide all necessary functions, so that frontend screens can perform all required operations.

#### Acceptance Criteria

1. THE Backend_Service SHALL provide functions for all user management operations including verification, blocking, and role updates
2. THE Backend_Service SHALL provide functions for equipment verification and rejection
3. THE Backend_Service SHALL provide functions for contract management operations
4. THE Backend_Service SHALL provide functions for insurance policy and claim management
5. THE Backend_Service SHALL provide functions for machinery tracking operations
6. THE Backend_Service SHALL provide functions for payment oversight and verification
7. THE Backend_Service SHALL provide functions for dispute resolution operations
8. THE Backend_Service SHALL provide functions for audit log retrieval and filtering
9. THE Backend_Service SHALL provide functions for system-wide statistics and reporting

### Requirement 3: Database RLS Policy Coverage

**User Story:** As a system administrator, I want proper RLS policies for all admin operations, so that admins can access all necessary data securely.

#### Acceptance Criteria

1. WHEN an admin queries the profiles table, THE Database_Table SHALL allow SELECT access via RLS_Policy
2. WHEN an admin updates the profiles table, THE Database_Table SHALL allow UPDATE access via RLS_Policy
3. WHEN an admin queries the equipment table, THE Database_Table SHALL allow SELECT access via RLS_Policy
4. WHEN an admin updates the equipment table, THE Database_Table SHALL allow UPDATE access via RLS_Policy
5. WHEN an admin queries the contracts table, THE Database_Table SHALL allow SELECT and UPDATE access via RLS_Policy
6. WHEN an admin queries the insurance_policies table, THE Database_Table SHALL allow SELECT access via RLS_Policy
7. WHEN an admin queries the insurance_claims table, THE Database_Table SHALL allow SELECT and UPDATE access via RLS_Policy
8. WHEN an admin queries the maintenance_records table, THE Database_Table SHALL allow SELECT access via RLS_Policy
9. WHEN an admin queries the performance_records table, THE Database_Table SHALL allow SELECT and UPDATE access via RLS_Policy
10. WHEN an admin queries the payments table, THE Database_Table SHALL allow SELECT and UPDATE access via RLS_Policy
11. WHEN an admin queries the disputes table, THE Database_Table SHALL allow SELECT and UPDATE access via RLS_Policy
12. WHEN an admin queries the audit_logs table, THE Database_Table SHALL allow SELECT access via RLS_Policy

### Requirement 4: Frontend-Backend Integration

**User Story:** As an administrator, I want all admin screens to properly call backend services, so that I can perform operations without errors.

#### Acceptance Criteria

1. WHEN UserManagementScreen loads, THE Screen_Component SHALL call Backend_Service.getAllUsers
2. WHEN UserManagementScreen performs verification, THE Screen_Component SHALL call Backend_Service.verifyUser
3. WHEN UserManagementScreen blocks a user, THE Screen_Component SHALL call Backend_Service.toggleUserBlock
4. WHEN PropertiesScreen loads in admin context, THE Screen_Component SHALL display equipment with admin capabilities
5. WHEN AdminDisputesScreen loads, THE Screen_Component SHALL call Backend_Service functions for dispute management
6. WHEN ContractListScreen loads in admin context, THE Screen_Component SHALL display all contracts with admin capabilities
7. WHEN InsuranceListScreen loads in admin context, THE Screen_Component SHALL display all policies with admin capabilities
8. WHEN MachineryListScreen loads in admin context, THE Screen_Component SHALL display all machinery with admin capabilities
9. WHEN PaymentListScreen loads in admin context, THE Screen_Component SHALL display all payments with admin capabilities
10. WHEN ReportsScreen loads, THE Screen_Component SHALL call Backend_Service.getDashboardStatistics
11. WHEN AuditLogScreen loads, THE Screen_Component SHALL call Backend_Service.getAuditLogs

### Requirement 5: Missing Backend Functions

**User Story:** As a developer, I want backend service functions for all admin operations, so that frontend screens have complete API coverage.

#### Acceptance Criteria

1. THE Backend_Service SHALL provide getAllContracts function for contract management
2. THE Backend_Service SHALL provide updateContractStatus function for contract approval
3. THE Backend_Service SHALL provide getAllInsurancePolicies function for insurance management
4. THE Backend_Service SHALL provide getAllInsuranceClaims function for claim management
5. THE Backend_Service SHALL provide updateClaimStatus function for claim processing
6. THE Backend_Service SHALL provide getAllMachineryRecords function for machinery tracking
7. THE Backend_Service SHALL provide getAllPayments function for payment oversight
8. THE Backend_Service SHALL provide updatePaymentStatus function for payment verification
9. THE Backend_Service SHALL provide getAllDisputes function for dispute resolution
10. THE Backend_Service SHALL provide updateDisputeStatus function for dispute management
11. THE Backend_Service SHALL provide assignDisputeResolver function for dispute assignment

### Requirement 6: Data Flow Validation

**User Story:** As a system architect, I want to validate complete data flow from database to frontend, so that all admin operations work end-to-end.

#### Acceptance Criteria

1. FOR ALL admin operations, THE system SHALL ensure data flows from Database_Table through Backend_Service to Screen_Component
2. WHEN an admin performs an update operation, THE system SHALL persist changes to Database_Table and reflect in Screen_Component
3. WHEN an admin queries data, THE system SHALL retrieve from Database_Table via Backend_Service and display in Screen_Component
4. WHEN RLS_Policy denies access, THE Backend_Service SHALL return appropriate error messages to Screen_Component
5. WHEN Backend_Service encounters errors, THE Screen_Component SHALL display user-friendly error messages

### Requirement 7: Navigation Stack Consistency

**User Story:** As an administrator, I want consistent navigation behavior across all admin screens, so that I can navigate predictably.

#### Acceptance Criteria

1. WHEN navigating to a tab-based screen, THE Navigation_Stack SHALL use navigation.navigate with tab and screen parameters
2. WHEN navigating to a stack-based screen, THE Navigation_Stack SHALL use navigation.navigate with screen parameter only
3. WHEN navigating back from any admin screen, THE Navigation_Stack SHALL return to AdminDashboard
4. THE AdminDashboardStack SHALL include all screens that should be accessible without tab switching
5. THE Tab_Navigator SHALL include all major admin sections as separate tabs

### Requirement 8: Error Handling and Feedback

**User Story:** As an administrator, I want clear error messages when operations fail, so that I can understand and resolve issues.

#### Acceptance Criteria

1. WHEN a Backend_Service function fails, THE system SHALL return an error object with success: false and error message
2. WHEN a Screen_Component receives an error, THE system SHALL display the error message to the admin
3. WHEN RLS_Policy blocks an operation, THE system SHALL return a permission denied error
4. WHEN network errors occur, THE system SHALL display appropriate connectivity error messages
5. WHEN data validation fails, THE system SHALL display specific validation error messages

### Requirement 9: Admin Permission Verification

**User Story:** As a security administrator, I want all admin screens to verify admin role, so that unauthorized users cannot access admin functions.

#### Acceptance Criteria

1. WHEN any admin screen loads, THE Screen_Component SHALL verify userInfo.role equals 'admin'
2. WHEN a non-admin user attempts to access admin screens, THE Screen_Component SHALL display access denied message
3. WHEN admin role verification fails, THE Screen_Component SHALL prevent rendering of admin functionality
4. THE Backend_Service SHALL verify admin role on the server side for all admin operations
5. WHEN server-side role verification fails, THE Backend_Service SHALL return unauthorized error

### Requirement 10: Missing RLS Policies for Admin Operations

**User Story:** As a database administrator, I want RLS policies for all tables that admins need to access, so that admin operations are properly authorized.

#### Acceptance Criteria

1. THE Database_Table SHALL have RLS_Policy "Admins can view all equipment" for equipment table
2. THE Database_Table SHALL have RLS_Policy "Admins can update all equipment" for equipment table
3. THE Database_Table SHALL have RLS_Policy "Admins can view all payments" for payments table
4. THE Database_Table SHALL have RLS_Policy "Admins can update all payments" for payments table
5. THE Database_Table SHALL have RLS_Policy "Admins can view all disputes" for disputes table
6. THE Database_Table SHALL have RLS_Policy "Admins can update all disputes" for disputes table
7. THE Database_Table SHALL have RLS_Policy "Admins can view all bookings" for bookings table
8. THE Database_Table SHALL have RLS_Policy "Admins can update all bookings" for bookings table
