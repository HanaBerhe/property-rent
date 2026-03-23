# Cherinet's Backend & Data Tasks

**Your Role**: Backend & Data - Build the "Engine" and secure the data.

## 📋 Task Overview

### ✅ Completed (By Setup)
- [x] Database Schema (9 tables in Supabase)
- [x] API Services (Auth, Equipment, Booking)
- [x] Row-Level Security (RLS policies)
- [x] File Storage setup
- [x] Data fetching hooks
- [x] Communication utilities (Call & WhatsApp)
- [x] Network optimization for Ethiopian mobile networks

---

## 🎯 Your Assigned Tasks

### 1. ✅ Database Schema (DONE)

**Location**: `supabase/migrations/`

**What's Implemented**:
- 9 tables: profiles, equipment, bookings, payments, reviews, disputes, notifications, corporate_accounts, audit_logs
- PostGIS for location search
- Triggers for auto-calculations
- Indexes for performance

**Your Folder**: `supabase/` (already set up)

---

### 2. ✅ Data Fetching Hooks (DONE)

**Location**: `src/hooks/`

**Files Created**:
```javascript
// Equipment data fetching
src/hooks/useEquipment.js
- useEquipmentList()      // Fetch equipment with filters
- useEquipmentDetails()   // Fetch single equipment
- useEquipmentByLocation() // Search by Ethiopian city
- useEquipmentCategories() // Get categories with counts

// Booking management
src/hooks/useBooking.js
- useMyBookings()         // Fetch user's bookings
- useCreateBooking()      // Create new booking
- useCheckAvailability()  // Check equipment availability
- useManageBooking()      // Approve/reject bookings
```

**Usage Example**:
```javascript
import { useEquipmentList } from '@/hooks/useEquipment';

function EquipmentScreen() {
  const { data, loading, error, refetch } = useEquipmentList({
    city: 'Addis Ababa',
    category: 'construction_machinery',
  });

  if (loading) return <Loading />;
  if (error) return <Error message={error} />;

  return <EquipmentList items={data} onRefresh={refetch} />;
}
```

**Optimizations**:
- Caching for offline support
- Optimized for low-bandwidth networks
- Auto-refetch intervals
- Error handling

---

### 3. ✅ Communication Logic (DONE)

**Location**: `src/utils/communication.js`

**Functions Implemented**:
```javascript
// Call vendor directly
callVendor(vendorPhone, vendorName)
// Opens native phone dialer

// WhatsApp vendor
whatsappVendor(vendorPhone, equipmentTitle, customMessage)
// Deep links to WhatsApp with pre-filled message

// SMS vendor
smsVendor(vendorPhone, message)
// Opens SMS app

// Show all contact options
showVendorContactOptions(vendor, equipmentTitle)
// Action sheet with all methods

// Utilities
formatEthiopianPhone(phone)      // Format phone numbers
isValidEthiopianPhone(phone)     // Validate Ethiopian numbers
```

**Usage Example**:
```javascript
import { callVendor, whatsappVendor } from '@/utils/communication';

function VendorContact({ vendor, equipment }) {
  return (
    <View>
      <Button 
        onPress={() => callVendor(vendor.phone, vendor.business_name)}
        title="Call Vendor"
      />
      <Button 
        onPress={() => whatsappVendor(vendor.phone, equipment.title)}
        title="WhatsApp"
      />
    </View>
  );
}
```

**Features**:
- Ethiopian phone number formatting (+251)
- Phone number validation
- Confirmation dialogs
- Fallback to web WhatsApp if app not installed
- Pre-filled messages with equipment context

---

### 4. ✅ Network Optimization (DONE)

**Location**: `src/utils/networkOptimization.js`

**Functions Implemented**:
```javascript
// Network checking
checkNetworkConnection()    // Check connection status
isSlowConnection()          // Detect 2G/3G

// Caching
cacheData(key, data)        // Cache data locally
getCachedData(key)          // Retrieve cached data
clearCache(key)             // Clear cache

// Smart fetching
fetchWithCache(key, fetchFn, options)
// Fetches with cache fallback for offline/slow networks

// Image optimization
optimizeImageUrl(url, quality)
// Optimize images for slow networks

// Request batching
batchRequests(requests, batchSize)
// Batch multiple requests

// Retry logic
retryWithBackoff(fn, maxRetries, delay)
// Retry failed requests with exponential backoff

// Network monitoring
monitorNetworkState(callback)
// Listen to network changes
```

**Usage Example**:
```javascript
import { fetchWithCache, isSlowConnection } from '@/utils/networkOptimization';

async function loadEquipment() {
  const result = await fetchWithCache(
    'equipment_list',
    () => getEquipment({ city: 'Addis Ababa' }),
    {
      cacheExpiry: 5 * 60 * 1000, // 5 minutes
      useStaleWhileRevalidate: true,
    }
  );

  if (result.fromCache) {
    console.log('Loaded from cache (offline or slow network)');
  }

  return result.data;
}
```

**Optimizations**:
- Cache with expiry
- Offline support
- Slow network detection
- Image quality adjustment
- Request batching
- Exponential backoff retry

---

### 5. ✅ Security (DONE)

**Location**: `supabase/migrations/002_row_level_security.sql`

**What's Implemented**:

#### Row-Level Security Policies

**Public Access**:
- Browse verified equipment
- View public vendor profiles

**Customer Access**:
- View/update own profile
- View own bookings
- Create bookings
- Leave reviews

**Vendor Access**:
- Manage own equipment
- View/manage equipment bookings
- Approve/reject rental requests

**Corporate Access**:
- Bulk rental requests
- View corporate account
- Access special pricing

**Admin Access**:
- View all data
- Verify users/equipment
- Resolve disputes
- Manage system

**Example Policy**:
```sql
-- Vendors can only see their own equipment
CREATE POLICY "Vendors see own equipment"
ON equipment FOR SELECT
USING (auth.uid() = vendor_id);

-- Customers can only view their own bookings
CREATE POLICY "Customers view own bookings"
ON bookings FOR SELECT
USING (auth.uid() = customer_id);
```

**Security Features**:
- Database-level security (impossible to bypass)
- Role-based access control
- Data isolation between users
- Secure file storage with policies

---

## 📁 Your Folder Structure

```
Your assigned folders:
├── src/hooks/                    # ✅ Data fetching hooks
│   ├── useEquipment.js
│   ├── useBooking.js
│   └── useAuth.js (TODO)
│
├── src/utils/                    # ✅ Utilities
│   ├── communication.js          # Call & WhatsApp
│   └── networkOptimization.js    # Network optimization
│
├── src/api/supabase/             # ✅ API services
│   ├── client.js
│   ├── auth.service.js
│   ├── equipment.service.js
│   └── booking.service.js
│
└── supabase/                     # ✅ Database
    └── migrations/
        ├── 001_initial_schema.sql
        ├── 002_row_level_security.sql
        └── 003_seed_data.sql
```

---

## 🔧 Additional Tasks (Optional)

### 1. Create useAuth Hook

**File**: `src/hooks/useAuth.js`

```javascript
import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { loginUser, registerUser, logoutUser } from '@/api';
import { setUser, clearUser } from '@/store/slices/userSlice';

export const useAuth = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const login = async (phone, password) => {
    setLoading(true);
    setError(null);
    try {
      const result = await loginUser(phone, password);
      if (result.success) {
        dispatch(setUser(result.profile));
        return { success: true };
      } else {
        setError(result.error);
        return { success: false, error: result.error };
      }
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    setError(null);
    try {
      const result = await registerUser(userData);
      if (result.success) {
        dispatch(setUser(result.profile));
        return { success: true };
      } else {
        setError(result.error);
        return { success: false, error: result.error };
      }
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await logoutUser();
      dispatch(clearUser());
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  return { login, register, logout, loading, error };
};
```

### 2. Add Real-time Subscriptions

**File**: `src/hooks/useRealtimeBookings.js`

```javascript
import { useEffect, useState } from 'react';
import { supabase } from '@/api';

export const useRealtimeBookings = (userId) => {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    // Subscribe to booking changes
    const subscription = supabase
      .channel('bookings')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings',
          filter: `vendor_id=eq.${userId}`,
        },
        (payload) => {
          console.log('Booking update:', payload);
          // Update bookings list
          if (payload.eventType === 'INSERT') {
            setBookings(prev => [...prev, payload.new]);
          } else if (payload.eventType === 'UPDATE') {
            setBookings(prev =>
              prev.map(b => (b.id === payload.new.id ? payload.new : b))
            );
          }
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [userId]);

  return bookings;
};
```

### 3. Add Payment Service

**File**: `src/api/supabase/payment.service.js`

```javascript
import { supabase } from './client';

export const createPayment = async (paymentData) => {
  try {
    const { data, error } = await supabase
      .from('payments')
      .insert([paymentData])
      .select()
      .single();

    if (error) throw error;

    return { success: true, payment: data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const getPaymentsByBooking = async (bookingId) => {
  try {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('booking_id', bookingId);

    if (error) throw error;

    return { success: true, payments: data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};
```

---

## 🧪 Testing Your Work

### Test Data Fetching
```bash
# Run test script
node scripts/test-backend.js
```

### Test in App
```javascript
// In any screen
import { useEquipmentList } from '@/hooks/useEquipment';
import { callVendor } from '@/utils/communication';

function TestScreen() {
  const { data, loading } = useEquipmentList({ city: 'Addis Ababa' });

  if (loading) return <Text>Loading...</Text>;

  return (
    <View>
      {data.map(item => (
        <Button
          key={item.id}
          title={`Call ${item.vendor.business_name}`}
          onPress={() => callVendor(item.vendor.phone, item.vendor.business_name)}
        />
      ))}
    </View>
  );
}
```

---

## 📚 Resources

### Supabase Documentation
- [Supabase Docs](https://supabase.com/docs)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Realtime](https://supabase.com/docs/guides/realtime)

### React Native
- [React Hooks](https://reactnative.dev/docs/hooks)
- [Linking API](https://reactnative.dev/docs/linking)
- [NetInfo](https://github.com/react-native-netinfo/react-native-netinfo)

---

## ✅ Checklist

### Completed
- [x] Database schema designed
- [x] API services created
- [x] Security policies implemented
- [x] Data fetching hooks created
- [x] Communication utilities (Call & WhatsApp)
- [x] Network optimization for Ethiopian networks
- [x] Caching for offline support

### Optional (Future)
- [ ] Create useAuth hook
- [ ] Add real-time subscriptions
- [ ] Create payment service
- [ ] Add notification service
- [ ] Add review service

---

## 🎯 Summary

**What You Have**:
- ✅ Complete database with 9 tables
- ✅ Secure API with RLS policies
- ✅ Data fetching hooks optimized for Ethiopian networks
- ✅ Call & WhatsApp vendor functionality
- ✅ Network optimization & caching
- ✅ Offline support

**Your Folders**:
- `src/hooks/` - Data fetching hooks
- `src/utils/` - Utilities (communication, network)
- `src/api/supabase/` - API services
- `supabase/` - Database migrations

**Next Steps**:
1. Test the hooks in your screens
2. Implement real-time subscriptions (optional)
3. Add payment service (optional)
4. Coordinate with Hannah (UI) and Abebe (routing)

---

**All your backend tasks are ready! Start integrating with the UI!** 🚀
