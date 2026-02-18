import { createSlice } from '@reduxjs/toolkit';

const flightsSlice = createSlice({
  name: 'flights',
  initialState: [],
  reducers: {
    addFlight: (state, action) => {
      state.push(action.payload);
    },
    removeFlight: (state, action) => {
      return state.filter(flight => flight.id !== action.payload);
    },
  },
});

export const { addFlight, removeFlight } = flightsSlice.actions;
export default flightsSlice.reducer;