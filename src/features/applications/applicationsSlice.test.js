import { configureStore } from '@reduxjs/toolkit';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import applicationsReducer from './applicationsSlice';
import { fetchApplications, createApplication } from './applicationsThunks';
import ApplicationsAPI from '../../api/ApplicationsAPI';

vi.mock('../../api/ApplicationsAPI', () => ({
  default: {
    fetchAll: vi.fn(),
    add: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('applications async actions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads applications on fulfilled (mock API)', async () => {
    const mockData = [
      { id: 1, type: 'Сантехника', comment: 'Тест', status: 'Не рассмотрено', dueDate: '01.01.2026', linkedDispatcher: '-' },
    ];

    ApplicationsAPI.fetchAll.mockResolvedValue(mockData);

    const store = configureStore({
      reducer: { applications: applicationsReducer },
    });

    await store.dispatch(fetchApplications());

    const state = store.getState().applications;
    expect(ApplicationsAPI.fetchAll).toHaveBeenCalledTimes(1);
    expect(state.status).toBe('succeeded');
    expect(state.items).toEqual(mockData);
    expect(state.error).toBeNull();
  });

  it('sets error on rejected', async () => {
    ApplicationsAPI.fetchAll.mockRejectedValue(new Error('Ошибка сервера'));

    const store = configureStore({
      reducer: { applications: applicationsReducer },
    });

    await store.dispatch(fetchApplications());

    const state = store.getState().applications;
    expect(state.status).toBe('failed');
    expect(state.error).toBe('Ошибка сервера');
  });

  it('creates application and adds it to store', async () => {
    const newItem = { id: 10, type: 'Электрика', comment: 'Новая', status: 'Не рассмотрено', dueDate: '02.02.2026', linkedDispatcher: '-' };
    ApplicationsAPI.add.mockReturnValue(newItem);

    const store = configureStore({
      reducer: { applications: applicationsReducer },
    });

    await store.dispatch(createApplication({ type: 'Электрика', comment: 'Новая' }));

    const state = store.getState().applications;
    expect(ApplicationsAPI.add).toHaveBeenCalledTimes(1);
    expect(state.items).toContainEqual(newItem);
  });
});
