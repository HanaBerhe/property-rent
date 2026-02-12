/**
 * Custom Hook: useBooking
 * Handles booking data fetching and management
 */

import { useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { BookingService } from '../api';

const {
  createBooking,
  getCustomerBookings,
  getVendorBookings,
  approveBooking,
  rejectBooking,
  checkAvailability,
} = BookingService;

/**
 * Hook to fetch user's bookings
 */
export const useMyBookings = (status = null) => {
  const { userInfo } = useSelector(state => state.user);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    if (!userInfo?.id) return;

    try {
      setLoading(true);
      setError(null);

      let result;
      if (userInfo.role === 'vendor') {
        result = await getVendorBookings(userInfo.id, status);
      } else {
        result = await getCustomerBookings(userInfo.id, status);
      }

      if (result.success) {
        setData(result.bookings);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userInfo, status]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refetch = useCallback(async () => {
    await fetchData();
  }, [fetchData]);

  return {
    bookings: data,
    loading,
    error,
    refetch,
  };
};

/**
 * Hook to create a new booking
 */
export const useCreateBooking = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const create = useCallback(async (bookingData) => {
    try {
      setLoading(true);
      setError(null);

      const result = await createBooking(bookingData);

      if (!result.success) {
        setError(result.error);
        return { success: false, error: result.error };
      }

      return { success: true, booking: result.booking };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    create,
    loading,
    error,
  };
};

/**
 * Hook to check equipment availability
 */
export const useCheckAvailability = () => {
  const [loading, setLoading] = useState(false);
  const [available, setAvailable] = useState(null);
  const [error, setError] = useState(null);

  const check = useCallback(async (equipmentId, startDate, endDate) => {
    try {
      setLoading(true);
      setError(null);

      const result = await checkAvailability(equipmentId, startDate, endDate);

      if (result.success) {
        setAvailable(result.isAvailable);
        return { success: true, isAvailable: result.isAvailable };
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
  }, []);

  return {
    check,
    available,
    loading,
    error,
  };
};

/**
 * Hook to manage booking (approve/reject) - for vendors
 */
export const useManageBooking = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const approve = useCallback(async (bookingId, notes = '') => {
    try {
      setLoading(true);
      setError(null);

      const result = await approveBooking(bookingId, notes);

      if (!result.success) {
        setError(result.error);
        return { success: false, error: result.error };
      }

      return { success: true, booking: result.booking };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  const reject = useCallback(async (bookingId, notes = '') => {
    try {
      setLoading(true);
      setError(null);

      const result = await rejectBooking(bookingId, notes);

      if (!result.success) {
        setError(result.error);
        return { success: false, error: result.error };
      }

      return { success: true, booking: result.booking };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    approve,
    reject,
    loading,
    error,
  };
};
