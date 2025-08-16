'use client';
import { configureStore } from '@reduxjs/toolkit';
import { modalSlice } from '@/lib/store/slicer/modalSlice';

const store = configureStore({
  reducer: {
    modal: modalSlice.reducer,
  },
});

export { store };
