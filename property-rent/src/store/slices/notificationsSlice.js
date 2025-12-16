import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  notifications: [
    // Sample notification data
    {
      id: 1,
      type: 'payment_due',
      title: 'Payment Due Soon',
      message: 'Payment for May 2023 is due in 3 days',
      relatedId: 1, // payment ID
      read: false,
      timestamp: '2023-05-28T10:30:00Z'
    },
    {
      id: 2,
      type: 'contract_expiry',
      title: 'Contract Expiring',
      message: 'Your contract for Excavator expires in 30 days',
      relatedId: 1, // contract ID
      read: false,
      timestamp: '2023-05-25T14:20:00Z'
    },
    {
      id: 3,
      type: 'maintenance_due',
      title: 'Maintenance Reminder',
      message: 'Scheduled maintenance for Excavator is due tomorrow',
      relatedId: 1, // machinery ID
      read: true,
      timestamp: '2023-05-20T09:15:00Z'
    },
    {
      id: 4,
      type: 'insurance_expiry',
      title: 'Insurance Expiring',
      message: 'Insurance for Excavator expires in 15 days',
      relatedId: 1, // machinery ID
      read: false,
      timestamp: '2023-05-26T16:45:00Z'
    }
  ],
  unreadCount: 3,
  loading: false,
  error: null,
};

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    addNotification: (state, action) => {
      state.notifications.unshift(action.payload);
      if (!action.payload.read) {
        state.unreadCount += 1;
      }
    },
    markAsRead: (state, action) => {
      const notification = state.notifications.find(n => n.id === action.payload);
      if (notification && !notification.read) {
        notification.read = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },
    markAllAsRead: (state) => {
      state.notifications.forEach(notification => {
        notification.read = true;
      });
      state.unreadCount = 0;
    },
    removeNotification: (state, action) => {
      const index = state.notifications.findIndex(n => n.id === action.payload);
      if (index !== -1) {
        const notification = state.notifications[index];
        if (!notification.read) {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
        state.notifications.splice(index, 1);
      }
    },
    clearNotifications: (state) => {
      state.notifications = [];
      state.unreadCount = 0;
    },
    fetchNotifications: (state) => {
      // In a real app, this would fetch from an API
      // For now, we'll just return the existing state
      return state;
    }
  },
});

export const { 
  addNotification, 
  markAsRead, 
  markAllAsRead, 
  removeNotification, 
  clearNotifications,
  fetchNotifications
} = notificationsSlice.actions;
export default notificationsSlice.reducer;