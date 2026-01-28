/**
 * API Layer - Central export point
 * Import all API services from here
 */

// Supabase client
export { supabase, getCurrentSession, getCurrentUser } from './supabase/client';

// Authentication service
export * from './supabase/auth.service';

// Equipment service
export * from './supabase/equipment.service';

// Booking service
export * from './supabase/booking.service';

// Payment service
export * from './supabase/payment.service';

// Review service
export * from './supabase/review.service';

// Notification service
export * from './supabase/notification.service';

// Dispute service
export * from './supabase/dispute.service';

// Admin service
export * from './supabase/admin.service';

// Export all services as a default object
import * as AuthService from './supabase/auth.service';
import * as EquipmentService from './supabase/equipment.service';
import * as BookingService from './supabase/booking.service';
import * as PaymentService from './supabase/payment.service';
import * as ReviewService from './supabase/review.service';
import * as NotificationService from './supabase/notification.service';
import * as DisputeService from './supabase/dispute.service';
import * as AdminService from './supabase/admin.service';

export default {
  Auth: AuthService,
  Equipment: EquipmentService,
  Booking: BookingService,
  Payment: PaymentService,
  Review: ReviewService,
  Notification: NotificationService,
  Dispute: DisputeService,
  Admin: AdminService,
};
