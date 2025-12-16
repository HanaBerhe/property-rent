import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  bookings: [
    {
      id: 1,
      property: 'Mercedes Sprinter Van',
      owner: 'City Transport Inc.',
      dates: 'May 15-20, 2023',
      totalCost: 400,
      status: 'active',
    },
    {
      id: 2,
      property: 'Caterpillar Bulldozer',
      owner: 'Construction Pros LLC',
      dates: 'May 10-15, 2023',
      totalCost: 1000,
      status: 'completed',
    },
    {
      id: 3,
      property: 'Generator 5kW',
      owner: 'Power Solutions Ltd',
      dates: 'Apr 28-May 5, 2023',
      totalCost: 240,
      status: 'completed',
    },
  ],
  loading: false,
  error: null,
};

const bookingsSlice = createSlice({
  name: 'bookings',
  initialState,
  reducers: {
    addBooking: (state, action) => {
      state.bookings.push(action.payload);
    },
    updateBookingStatus: (state, action) => {
      const { id, status } = action.payload;
      const booking = state.bookings.find((booking) => booking.id === id);
      if (booking) {
        booking.status = status;
      }
    },
    removeBooking: (state, action) => {
      state.bookings = state.bookings.filter(
        (booking) => booking.id !== action.payload
      );
    },
  },
});

export const { addBooking, updateBookingStatus, removeBooking } = bookingsSlice.actions;
export default bookingsSlice.reducer;