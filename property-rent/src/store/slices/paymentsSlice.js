import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  payments: [
    // Sample payment data
    {
      id: 1,
      contractId: 1,
      lesseeId: 1,
      lessorId: 2,
      period: 'May 2023',
      performanceSheet: 'performance_may_2023.pdf',
      totalAmount: 150000,
      withholdingTaxPercent: 3,
      withholdingTaxAmount: 4500,
      netPayableAmount: 145500,
      status: 'pending_approval',
      approvedByLessee: false,
      approvedByLessor: false,
      receiptDocument: 'receipt_001.pdf',
      paymentDate: null,
      createdAt: '2023-06-01',
      updatedAt: '2023-06-01'
    }
  ],
  loading: false,
  error: null,
};

const paymentsSlice = createSlice({
  name: 'payments',
  initialState,
  reducers: {
    addPayment: (state, action) => {
      state.payments.push(action.payload);
    },
    updatePayment: (state, action) => {
      const index = state.payments.findIndex(payment => payment.id === action.payload.id);
      if (index !== -1) {
        state.payments[index] = { ...state.payments[index], ...action.payload };
      }
    },
    removePayment: (state, action) => {
      state.payments = state.payments.filter(payment => payment.id !== action.payload);
    },
    approvePaymentByLessee: (state, action) => {
      const payment = state.payments.find(p => p.id === action.payload);
      if (payment) {
        payment.approvedByLessee = true;
        payment.updatedAt = new Date().toISOString().split('T')[0];
        // If both parties have approved, mark as ready for payment
        if (payment.approvedByLessor) {
          payment.status = 'ready_for_payment';
        }
      }
    },
    approvePaymentByLessor: (state, action) => {
      const payment = state.payments.find(p => p.id === action.payload);
      if (payment) {
        payment.approvedByLessor = true;
        payment.updatedAt = new Date().toISOString().split('T')[0];
        // If both parties have approved, mark as ready for payment
        if (payment.approvedByLessee) {
          payment.status = 'ready_for_payment';
        }
      }
    },
    processPayment: (state, action) => {
      const payment = state.payments.find(p => p.id === action.payload);
      if (payment) {
        payment.status = 'paid';
        payment.paymentDate = new Date().toISOString().split('T')[0];
        payment.updatedAt = new Date().toISOString().split('T')[0];
      }
    },
    calculateWithholdingTax: (state, action) => {
      const { amount, taxPercentage } = action.payload;
      return (amount * taxPercentage) / 100;
    },
    fetchPayments: (state) => {
      // In a real app, this would fetch from an API
      // For now, we'll just return the existing state
      return state;
    }
  },
});

export const { 
  addPayment, 
  updatePayment, 
  removePayment, 
  approvePaymentByLessee, 
  approvePaymentByLessor, 
  processPayment,
  calculateWithholdingTax,
  fetchPayments
} = paymentsSlice.actions;
export default paymentsSlice.reducer;