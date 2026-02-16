/**
 * Supabase API Services Index
 * Central export point for all backend services
 */

// Core client
export { supabase, getCurrentSession, getCurrentUser } from './client';

// Authentication
export * as AuthService from './auth.service';

// Equipment Management
export * as EquipmentService from './equipment.service';

// Booking Management
export * as BookingService from './booking.service';

// Payment Management
export * as PaymentService from './payment.service';

// Review & Rating
export * as ReviewService from './review.service';

// Notifications
export * as NotificationService from './notification.service';

// Dispute Management
export * as DisputeService from './dispute.service';

// Admin Functions
export * as AdminService from './admin.service';

// Corporate Management
export * as CorporateService from './corporate.service';

// Machinery Management (Maintenance & Performance)
export * as MachineryService from './machinery.service';

// Messaging & Communication
export * as MessagingService from './messaging.service';

// OTP Verification
export * as OTPService from './otp.service';

// Default export with all services
export default {
  Auth: require('./auth.service').default,
  Equipment: require('./equipment.service').default,
  Booking: require('./booking.service').default,
  Payment: require('./payment.service').default,
  Review: require('./review.service').default,
  Notification: require('./notification.service').default,
  Dispute: require('./dispute.service').default,
  Admin: require('./admin.service').default,
  Corporate: require('./corporate.service').default,
  Messaging: require('./messaging.service').default,
};
