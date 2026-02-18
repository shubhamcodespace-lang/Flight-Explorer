import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import flightsReducer from './flightsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    flights: flightsReducer,
  },
});