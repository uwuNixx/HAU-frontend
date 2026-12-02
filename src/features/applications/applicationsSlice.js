import { createSlice } from '@reduxjs/toolkit';
import {
  fetchApplications,
  createApplication,
  updateApplication,
  deleteApplication,
} from './applicationsThunks';

const initialState = {
  items: [],
  status: 'idle', // idle | loading | succeeded | failed
  error: null,
};

const applicationsSlice = createSlice({
  name: 'applications',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchApplications.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchApplications.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchApplications.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message;
      })
      .addCase(createApplication.pending, (state) => {
        state.error = null;
      })
      .addCase(createApplication.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(createApplication.rejected, (state, action) => {
        state.error = action.payload || action.error.message;
      })
      .addCase(updateApplication.pending, (state) => {
        state.error = null;
      })
      .addCase(updateApplication.fulfilled, (state, action) => {
        const index = state.items.findIndex((item) => item.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(updateApplication.rejected, (state, action) => {
        state.error = action.payload || action.error.message;
      })
      .addCase(deleteApplication.pending, (state) => {
        state.error = null;
      })
      .addCase(deleteApplication.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.payload);
      })
      .addCase(deleteApplication.rejected, (state, action) => {
        state.error = action.payload || action.error.message;
      });
  },
});

export default applicationsSlice.reducer;
