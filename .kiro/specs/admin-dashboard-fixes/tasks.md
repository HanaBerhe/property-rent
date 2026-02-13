# Implementation Plan: Admin Dashboard Fixes

## Overview

This implementation plan addresses comprehensive fixes for the admin dashboard navigation, backend services, database RLS policies, and frontend-backend integration. The tasks are organized to fix navigation first, then add missing backend functions, create RLS policies, and finally verify end-to-end integration.

## Tasks

- [x] 1. Fix navigation structure and handlers
  - Update AdminDashboardScreen navigation handler to support both tab and stack navigation
  - Verify all 9 navigation actions have correct tab/screen configuration
  - Test navigation to each admin section
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 7.1, 7.2, 7.3_

- [x] 2. Add missing backend service functions for contract management
  - [x] 2.1 Implement getAllContracts function in admin.service.js
    - Query contracts table with filters
    - Include lessee and lessor profile information
    - Return formatted response with success/error
    - _Requirements: 2.3, 5.1_
  
  - [x] 2.2 Implement updateContractStatus function in admin.service.js
    - Update contract status with admin notes
    - Create audit log entry
    - Send notification to contract parties
    - _Requirements: 2.3, 5.2_

- [x] 3. Add missing backend service functions for insurance management
  - [x] 3.1 Implement getAllInsurancePolicies function in admin.service.js
    - Query insurance_policies table with filters
    - Include vendor and equipment information
    - Return formatted response
    - _Requirements: 2.4, 5.3_
  
  - [x] 3.2 Implement getAllInsuranceClaims function in admin.service.js
    - Query insurance_claims table with filters
    - Include policy and claimant information
    - Return formatted response
    - _Requirements: 2.4, 5.4_
  
  - [x] 3.3 Implement updateClaimStatus function in admin.service.js
    - Update claim status with admin notes
    - Create audit log entry
    - Send notification to claimant
    - _Requirements: 2.4, 5.5_

- [x] 4. Add missing backend service functions for machinery tracking
  - [x] 4.1 Implement getAllMachineryRecords function in admin.service.js
    - Query maintenance_records and performance_records tables
    - Combine and format results
    - Include equipment and vendor information
    - _Requirements: 2.5, 5.6_

- [x] 5. Add missing backend service functions for payment oversight
  - [x] 5.1 Implement getAllPayments function in admin.service.js
    - Query payments table with filters
    - Include payer, receiver, and booking information
    - Return formatted response
    - _Requirements: 2.6, 5.7_
  
  - [x] 5.2 Implement updatePaymentStatus function in admin.service.js
    - Update payment status with admin notes
    - Create audit log entry
    - Send notification to payer and receiver
    - _Requirements: 2.6, 5.8_

- [x] 6. Add missing backend service functions for dispute resolution
  - [x] 6.1 Implement getAllDisputes function in admin.service.js
    - Query disputes table with filters
    - Include raised_by and against_user profile information
    - Include booking information
    - _Requirements: 2.7, 5.9_
  
  - [x] 6.2 Implement updateDisputeStatus function in admin.service.js
    - Update dispute status with resolution notes
    - Create audit log entry
    - Send notifications to involved parties
    - _Requirements: 2.7, 5.10_
  
  - [x] 6.3 Implement assignDisputeResolver function in admin.service.js
    - Assign resolver to dispute
    - Create audit log entry
    - Send notification to resolver
    - _Requirements: 2.7, 5.11_

- [x] 7. Checkpoint - Verify all backend functions exist
  - Ensure all tests pass, ask the user if questions arise.

- [x] 8. Create database migration for missing RLS policies
  - [x] 8.1 Create migration file for admin RLS policies
    - Create file: supabase/migrations/012_admin_rls_policies.sql
    - Add header comments and migration description
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 3.10, 3.11, 3.12, 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7, 10.8_
  
  - [x] 8.2 Add equipment table admin policies
    - Create "Admins can view all equipment" SELECT policy
    - Create "Admins can update all equipment" UPDATE policy
    - _Requirements: 3.3, 3.4, 10.1, 10.2_
  
  - [x] 8.3 Add payments table admin policies
    - Create "Admins can view all payments" SELECT policy
    - Create "Admins can update all payments" UPDATE policy
    - _Requirements: 3.10, 10.3, 10.4_
  
  - [x] 8.4 Add disputes table admin policies
    - Create "Admins can view all disputes" SELECT policy
    - Create "Admins can update all disputes" UPDATE policy
    - _Requirements: 3.11, 10.5, 10.6_
  
  - [x] 8.5 Add bookings table admin policies
    - Create "Admins can view all bookings" SELECT policy
    - Create "Admins can update all bookings" UPDATE policy
    - _Requirements: 10.7, 10.8_

- [x] 9. Update frontend screens to use new backend functions
  - [x] 9.1 Update ContractListScreen for admin context
    - Import getAllContracts from admin.service.js
    - Add admin-specific UI elements (status update buttons)
    - Call getAllContracts when user is admin
    - Handle errors and loading states
    - _Requirements: 4.6_
  
  - [x] 9.2 Update InsuranceListScreen for admin context
    - Import getAllInsurancePolicies and getAllInsuranceClaims
    - Add admin-specific UI elements
    - Call appropriate functions when user is admin
    - Handle errors and loading states
    - _Requirements: 4.7_
  
  - [x] 9.3 Update MachineryListScreen for admin context
    - Import getAllMachineryRecords from admin.service.js
    - Add admin-specific UI elements
    - Call getAllMachineryRecords when user is admin
    - Handle errors and loading states
    - _Requirements: 4.8_
  
  - [x] 9.4 Update PaymentListScreen for admin context
    - Import getAllPayments and updatePaymentStatus
    - Add admin-specific UI elements (verify button)
    - Call getAllPayments when user is admin
    - Handle errors and loading states
    - _Requirements: 4.9_
  
  - [x] 9.5 Update AdminDisputesScreen to use new functions
    - Import getAllDisputes, updateDisputeStatus, assignDisputeResolver
    - Replace existing dispute queries with new functions
    - Add UI for assigning resolvers
    - Handle errors and loading states
    - _Requirements: 4.5_
  
  - [x] 9.6 Update ReportsScreen to use getDashboardStatistics
    - Verify existing call to getDashboardStatistics
    - Add error handling if missing
    - Display statistics in admin-friendly format
    - _Requirements: 4.10_
  
  - [x] 9.7 Update AuditLogScreen to use getAuditLogs
    - Verify existing call to getAuditLogs
    - Add filter UI for audit log queries
    - Handle errors and loading states
    - _Requirements: 4.11_

- [x] 10. Add admin role verification to all admin screens
  - [x] 10.1 Add role check to UserManagementScreen
    - Check userInfo.role === 'admin' at component mount
    - Display access denied message for non-admins
    - Prevent rendering of admin functionality
    - _Requirements: 9.1, 9.2, 9.3_
  
  - [x] 10.2 Add role check to AdminDisputesScreen
    - Check userInfo.role === 'admin' at component mount
    - Display access denied message for non-admins
    - _Requirements: 9.1, 9.2, 9.3_
  
  - [x] 10.3 Add role check to AuditLogScreen
    - Check userInfo.role === 'admin' at component mount
    - Display access denied message for non-admins
    - _Requirements: 9.1, 9.2, 9.3_
  
  - [x] 10.4 Add server-side role verification to all new backend functions
    - Add admin role check at start of each function
    - Return unauthorized error if not admin
    - _Requirements: 9.4, 9.5_

- [x] 11. Add consistent error handling to all admin screens
  - [x] 11.1 Create reusable error display component
    - Create ErrorMessage component in src/components/common/
    - Accept error prop and display styled error message
    - Include retry button option
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_
  
  - [x] 11.2 Update all admin screens to use ErrorMessage component
    - Add error state to each screen
    - Wrap backend calls in try-catch
    - Display ErrorMessage when errors occur
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [x] 12. Checkpoint - Test navigation and data flow
  - Ensure all tests pass, ask the user if questions arise.

- [x] 13. Integration testing and verification
  - [x] 13.1 Test all 9 navigation paths
    - Click each navigation item in AdminDashboardScreen
    - Verify correct screen loads
    - Verify no navigation errors
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9_
  
  - [x] 13.2 Test backend service functions
    - Call each new backend function with test data
    - Verify response format matches design
    - Verify error handling works correctly
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9_
  
  - [x] 13.3 Test RLS policies
    - Test admin user can access all tables
    - Test non-admin user cannot access admin-only data
    - Verify appropriate errors are returned
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 3.10, 3.11, 3.12_
  
  - [x] 13.4 Test end-to-end data flow
    - Perform admin operation from frontend
    - Verify data persists to database
    - Verify data displays correctly in UI
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [x] 14. Final checkpoint - Complete verification
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Navigation fixes should be completed first to ensure all screens are accessible
- Backend functions should be added before updating frontend screens
- RLS policies must be created before testing admin operations
- Each checkpoint provides an opportunity to verify progress and address issues
- All backend functions follow consistent response format: { success, data/error, message }
- All frontend screens should implement consistent error handling
- Server-side role verification is critical for security
