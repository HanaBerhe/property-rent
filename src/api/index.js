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

// Future services (uncomment when created)
// export * from './supabase/payment.service';
// export * from './supabase/review.service';
// export * from './supabase/notification.service';
