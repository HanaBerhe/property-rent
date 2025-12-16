import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  properties: [
    {
      id: 1,
      name: 'Toyota Hilux Pickup',
      owner: 'Smith Rentals',
      location: 'Addis Ababa',
      type: 'Vehicle',
      price: 50,
      image: 'truck', // Changed from 'truck-moving' to 'truck'
      featured: true,
    },
    {
      id: 2,
      name: 'Komatsu Excavator',
      owner: 'ABC Construction',
      location: 'Dire Dawa',
      type: 'Construction Equipment',
      price: 200,
      image: 'tools', // This is a valid icon
      featured: true,
    },
    {
      id: 3,
      name: 'John Deere Tractor',
      owner: 'Farm Equipment Co.',
      location: 'Hawassa',
      type: 'Agricultural Equipment',
      price: 120,
      image: 'tractor', // This is a valid icon
      featured: false,
    },
    {
      id: 4,
      name: 'Mercedes Sprinter Van',
      owner: 'City Transport',
      location: 'Addis Ababa',
      type: 'Vehicle',
      price: 80,
      image: 'car', // This is a valid icon
      featured: false,
    },
  ],
  loading: false,
  error: null,
};

const propertiesSlice = createSlice({
  name: 'properties',
  initialState,
  reducers: {
    addProperty: (state, action) => {
      state.properties.push(action.payload);
    },
    removeProperty: (state, action) => {
      state.properties = state.properties.filter(
        (property) => property.id !== action.payload
      );
    },
    updateProperty: (state, action) => {
      const index = state.properties.findIndex(
        (property) => property.id === action.payload.id
      );
      if (index !== -1) {
        state.properties[index] = action.payload;
      }
    },
  },
});

export const { addProperty, removeProperty, updateProperty } = propertiesSlice.actions;
export default propertiesSlice.reducer;