import { createAsyncThunk } from '@reduxjs/toolkit';
import ApplicationsAPI from '../../api/ApplicationsAPI';

export const fetchApplications = createAsyncThunk(
  'applications/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const data = await ApplicationsAPI.fetchAll();
      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'Не удалось загрузить заявки');
    }
  }
);

export const createApplication = createAsyncThunk(
  'applications/create',
  async (applicationData, { rejectWithValue }) => {
    try {
      const created = await ApplicationsAPI.add(applicationData);
      return created;
    } catch (error) {
      return rejectWithValue(error.message || 'Не удалось создать заявку');
    }
  }
);

export const updateApplication = createAsyncThunk(
  'applications/update',
  async (application, { rejectWithValue }) => {
    try {
      const updated = await ApplicationsAPI.update(application);
      return updated;
    } catch (error) {
      return rejectWithValue(error.message || 'Не удалось обновить заявку');
    }
  }
);

export const deleteApplication = createAsyncThunk(
  'applications/delete',
  async (id, { rejectWithValue }) => {
    try {
      await ApplicationsAPI.delete(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.message || 'Не удалось удалить заявку');
    }
  }
);
