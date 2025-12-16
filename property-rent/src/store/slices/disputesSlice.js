import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  disputes: [
    // Sample dispute data
    {
      id: 1,
      contractId: 1,
      reporter: 'John Smith',
      reporterRole: 'Lessee',
      subject: 'Machinery breakdown and delayed replacement',
      description: 'The excavator broke down on May 3rd and the replacement machinery was delivered 2 days late, causing project delays.',
      status: 'open',
      comments: [
        {
          id: 1,
          author: 'Sarah Johnson',
          authorRole: 'Lessor',
          text: 'We apologize for the delay. Our replacement machinery was dispatched within 12 hours as per contract.',
          timestamp: '2023-05-04T10:30:00Z'
        }
      ],
      createdAt: '2023-05-03T14:20:00Z',
      updatedAt: '2023-05-04T10:30:00Z'
    }
  ],
  loading: false,
  error: null,
};

const disputesSlice = createSlice({
  name: 'disputes',
  initialState,
  reducers: {
    addDispute: (state, action) => {
      state.disputes.push(action.payload);
    },
    updateDispute: (state, action) => {
      const index = state.disputes.findIndex(dispute => dispute.id === action.payload.id);
      if (index !== -1) {
        state.disputes[index] = { ...state.disputes[index], ...action.payload };
      }
    },
    removeDispute: (state, action) => {
      state.disputes = state.disputes.filter(dispute => dispute.id !== action.payload);
    },
    addComment: (state, action) => {
      const { disputeId, comment } = action.payload;
      const dispute = state.disputes.find(d => d.id === disputeId);
      if (dispute) {
        if (!dispute.comments) {
          dispute.comments = [];
        }
        dispute.comments.push(comment);
        dispute.updatedAt = new Date().toISOString();
      }
    },
    updateDisputeStatus: (state, action) => {
      const { disputeId, status } = action.payload;
      const dispute = state.disputes.find(d => d.id === disputeId);
      if (dispute) {
        dispute.status = status;
        dispute.updatedAt = new Date().toISOString();
      }
    },
    escalateDispute: (state, action) => {
      const dispute = state.disputes.find(d => d.id === action.payload);
      if (dispute) {
        dispute.status = 'escalated';
        dispute.updatedAt = new Date().toISOString();
      }
    },
    resolveDispute: (state, action) => {
      const dispute = state.disputes.find(d => d.id === action.payload);
      if (dispute) {
        dispute.status = 'resolved';
        dispute.updatedAt = new Date().toISOString();
      }
    },
    fetchDisputes: (state) => {
      // In a real app, this would fetch from an API
      // For now, we'll just return the existing state
      return state;
    }
  },
});

export const { 
  addDispute, 
  updateDispute, 
  removeDispute, 
  addComment,
  updateDisputeStatus,
  escalateDispute,
  resolveDispute,
  fetchDisputes
} = disputesSlice.actions;
export default disputesSlice.reducer;