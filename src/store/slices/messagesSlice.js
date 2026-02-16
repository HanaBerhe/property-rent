import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  conversations: [],
  currentConversation: null,
  messages: [],
  totalUnreadCount: 0,
  loading: false,
  error: null,
};

const messagesSlice = createSlice({
  name: 'messages',
  initialState,
  reducers: {
    // Conversations
    setConversations: (state, action) => {
      state.conversations = action.payload;
      state.loading = false;
    },
    addConversation: (state, action) => {
      const exists = state.conversations.find(c => c.id === action.payload.id);
      if (!exists) {
        state.conversations.unshift(action.payload);
      }
    },
    updateConversation: (state, action) => {
      const index = state.conversations.findIndex(c => c.id === action.payload.id);
      if (index !== -1) {
        state.conversations[index] = { ...state.conversations[index], ...action.payload };
      }
    },
    removeConversation: (state, action) => {
      state.conversations = state.conversations.filter(c => c.id !== action.payload);
    },

    // Current conversation
    setCurrentConversation: (state, action) => {
      state.currentConversation = action.payload;
    },
    clearCurrentConversation: (state) => {
      state.currentConversation = null;
      state.messages = [];
    },

    // Messages
    setMessages: (state, action) => {
      state.messages = action.payload;
      state.loading = false;
    },
    addMessage: (state, action) => {
      const exists = state.messages.find(m => m.id === action.payload.id);
      if (!exists) {
        state.messages.push(action.payload);
      }
    },
    updateMessage: (state, action) => {
      const index = state.messages.findIndex(m => m.id === action.payload.id);
      if (index !== -1) {
        state.messages[index] = { ...state.messages[index], ...action.payload };
      }
    },
    deleteMessage: (state, action) => {
      state.messages = state.messages.filter(m => m.id !== action.payload);
    },
    markMessagesAsRead: (state, action) => {
      const conversationId = action.payload;
      state.messages = state.messages.map(m => 
        m.conversation_id === conversationId ? { ...m, is_read: true } : m
      );
    },

    // Unread count
    setTotalUnreadCount: (state, action) => {
      state.totalUnreadCount = action.payload;
    },
    incrementUnreadCount: (state) => {
      state.totalUnreadCount += 1;
    },
    decrementUnreadCount: (state, action) => {
      const count = action.payload || 1;
      state.totalUnreadCount = Math.max(0, state.totalUnreadCount - count);
    },
    resetUnreadCount: (state) => {
      state.totalUnreadCount = 0;
    },

    // Loading and errors
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    clearError: (state) => {
      state.error = null;
    },

    // Reset state
    resetMessagesState: () => initialState,
  },
});

export const {
  setConversations,
  addConversation,
  updateConversation,
  removeConversation,
  setCurrentConversation,
  clearCurrentConversation,
  setMessages,
  addMessage,
  updateMessage,
  deleteMessage,
  markMessagesAsRead,
  setTotalUnreadCount,
  incrementUnreadCount,
  decrementUnreadCount,
  resetUnreadCount,
  setLoading,
  setError,
  clearError,
  resetMessagesState,
} = messagesSlice.actions;

// Selectors
export const selectConversations = (state) => state.messages.conversations;
export const selectCurrentConversation = (state) => state.messages.currentConversation;
export const selectMessages = (state) => state.messages.messages;
export const selectTotalUnreadCount = (state) => state.messages.totalUnreadCount;
export const selectMessagesLoading = (state) => state.messages.loading;
export const selectMessagesError = (state) => state.messages.error;

export default messagesSlice.reducer;
