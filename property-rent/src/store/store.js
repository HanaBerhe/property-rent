import { configureStore } from '@reduxjs/toolkit';
import userReducer from './slices/userSlice';
import propertiesReducer from './slices/propertiesSlice';
import bookingsReducer from './slices/bookingsSlice';
import contractsReducer from './slices/contractsSlice';
import paymentsReducer from './slices/paymentsSlice';
import machineryReducer from './slices/machinerySlice';
import disputesReducer from './slices/disputesSlice';
import notificationsReducer from './slices/notificationsSlice';

export const store = configureStore({
  reducer: {
    user: userReducer,
    properties: propertiesReducer,
    bookings: bookingsReducer,
    contracts: contractsReducer,
    payments: paymentsReducer,
    machinery: machineryReducer,
    disputes: disputesReducer,
    notifications: notificationsReducer,
  },
});