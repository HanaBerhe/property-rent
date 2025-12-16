import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  userInfo: null,
  stats: {
    propertiesListed: 5,
    activeRentals: 3,
    totalEarnings: 1240,
  },
  isAuthenticated: false,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.userInfo = action.payload;
      state.isAuthenticated = true;
    },
    clearUser: (state) => {
      state.userInfo = null;
      state.isAuthenticated = false;
    },
    updateStats: (state, action) => {
      state.stats = { ...state.stats, ...action.payload };
    },
    updateUserRole: (state, action) => {
      if (state.userInfo) {
        state.userInfo.role = action.payload;
      }
    },
  },
});

export const { setUser, clearUser, updateStats, updateUserRole } = userSlice.actions;
export default userSlice.reducer;