import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import userReducer from './slices/userSlice';
import propertiesReducer from './slices/propertiesSlice';
import bookingsReducer from './slices/bookingsSlice';
import contractsReducer from './slices/contractsSlice';
import paymentsReducer from './slices/paymentsSlice';
import machineryReducer from './slices/machinerySlice';
import disputesReducer from './slices/disputesSlice';
import notificationsReducer from './slices/notificationsSlice';

// Configuration for Redux Persist
const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['user'], // Only persist the user slice
};

const persistedUserReducer = persistReducer(persistConfig, userReducer);

export const store = configureStore({
  reducer: {
    user: persistedUserReducer,
    properties: propertiesReducer,
    bookings: bookingsReducer,
    contracts: contractsReducer,
    payments: paymentsReducer,
    machinery: machineryReducer,
    disputes: disputesReducer,
    notifications: notificationsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
});

export const persistor = persistStore(store);