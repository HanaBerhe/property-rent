/**
 * API Layer - Central export point
 * Import all API services from here
 */

// Supabase client
export { supabase, getCurrentSession, getCurrentUser } from './supabase/client';

// Import services as namespaces to avoid naming conflicts
import * as AuthService from './supabase/auth.service';
import * as OTPService from './supabase/otp.service';
import * as EquipmentService from './supabase/equipment.service';
import * as BookingService from './supabase/booking.service';
import * as PaymentService from './supabase/payment.service';
import * as ReviewService from './supabase/review.service';
import * as NotificationService from './supabase/notification.service';
import * as DisputeService from './supabase/dispute.service';
import * as AdminService from './supabase/admin.service';
import * as CorporateService from './supabase/corporate.service';
import * as MachineryService from './supabase/machinery.service';
import * as ContractService from './supabase/contract.service';
import * as InsuranceService from './supabase/insurance.service';
import * as MessagingService from './supabase/messaging.service';

// Export services as namespaces
export {
  AuthService,
  OTPService,
  EquipmentService,
  BookingService,
  PaymentService,
  ReviewService,
  NotificationService,
  DisputeService,
  AdminService,
  CorporateService,
  MachineryService,
  ContractService,
  InsuranceService,
  MessagingService,
};

// Default export with all services
export default {
  Auth: AuthService,
  OTP: OTPService,
  Equipment: EquipmentService,
  Booking: BookingService,
  Payment: PaymentService,
  Review: ReviewService,
  Notification: NotificationService,
  Dispute: DisputeService,
  Admin: AdminService,
  Corporate: CorporateService,
  Machinery: MachineryService,
  Contract: ContractService,
  Insurance: InsuranceService,
  Messaging: MessagingService,
};
