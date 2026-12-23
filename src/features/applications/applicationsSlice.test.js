import { configureStore } from '@reduxjs/toolkit';
import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import applicationsReducer from './applicationsSlice';
import {
  fetchApplications,
  createApplication,
  updateApplication,
  deleteApplication,
} from './applicationsThunks';
import ApplicationsAPI from '../../api/ApplicationsAPI';

jest.mock('../../api/ApplicationsAPI', () => ({
  __esModule: true,
  default: {
    fetchAll: jest.fn(),
    add: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}));

const createTestStore = () =>
  configureStore({
    reducer: { applications: applicationsReducer },
  });

const sampleApplication = {
  id: 1,
  type: 'Сантехника',
  comment: 'Тест',
  status: 'Не рассмотрено',
  dueDate: '01.01.2026',
  linkedDispatcher: '-',
};

describe('applicationsSlice', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns the initial state', () => {
    const store = createTestStore();

    expect(store.getState().applications).toEqual({
      items: [],
      status: 'idle',
      error: null,
    });
  });

  it('sets loading status while applications are being fetched', async () => {
    let resolveRequest;
    ApplicationsAPI.fetchAll.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      })
    );

    const store = createTestStore();
    const request = store.dispatch(fetchApplications());

    expect(store.getState().applications.status).toBe('loading');

    resolveRequest([sampleApplication]);
    await request;

    expect(store.getState().applications.status).toBe('succeeded');
  });

  it('loads applications on fulfilled (mock API)', async () => {
    const mockData = [sampleApplication];
    ApplicationsAPI.fetchAll.mockResolvedValue(mockData);

    const store = createTestStore();
    await store.dispatch(fetchApplications());

    const state = store.getState().applications;
    expect(ApplicationsAPI.fetchAll).toHaveBeenCalledTimes(1);
    expect(state.status).toBe('succeeded');
    expect(state.items).toEqual(mockData);
    expect(state.error).toBeNull();
  });

  it('sets error on rejected fetch', async () => {
    ApplicationsAPI.fetchAll.mockRejectedValue(new Error('Ошибка сервера'));

    const store = createTestStore();
    await store.dispatch(fetchApplications());

    const state = store.getState().applications;
    expect(state.status).toBe('failed');
    expect(state.error).toBe('Ошибка сервера');
  });

  it('uses the default error message when rejection has no message', async () => {
    ApplicationsAPI.fetchAll.mockRejectedValue({});

    const store = createTestStore();
    await store.dispatch(fetchApplications());

    expect(store.getState().applications.error).toBe('Не удалось загрузить заявки');
  });

  it('creates application and adds it to store', async () => {
    const newItem = {
      id: 10,
      type: 'Электрика',
      comment: 'Новая',
      status: 'Не рассмотрено',
      dueDate: '02.02.2026',
      linkedDispatcher: '-',
    };
    ApplicationsAPI.add.mockReturnValue(newItem);

    const store = createTestStore();
    await store.dispatch(createApplication({ type: 'Электрика', comment: 'Новая' }));

    const state = store.getState().applications;
    expect(ApplicationsAPI.add).toHaveBeenCalledWith({ type: 'Электрика', comment: 'Новая' });
    expect(ApplicationsAPI.add).toHaveBeenCalledTimes(1);
    expect(state.items).toContainEqual(newItem);
  });

  it('sets error when create is rejected', async () => {
    ApplicationsAPI.add.mockImplementation(() => {
      throw new Error('Ошибка создания');
    });

    const store = createTestStore();
    await store.dispatch(createApplication({ type: 'Электрика' }));

    expect(store.getState().applications.error).toBe('Ошибка создания');
    expect(store.getState().applications.items).toEqual([]);
  });

  it('updates an existing application', async () => {
    ApplicationsAPI.fetchAll.mockResolvedValue([sampleApplication]);
    const updated = { ...sampleApplication, comment: 'Обновлено', status: 'Выполнено' };
    ApplicationsAPI.update.mockReturnValue(updated);

    const store = createTestStore();
    await store.dispatch(fetchApplications());
    await store.dispatch(updateApplication(updated));

    expect(ApplicationsAPI.update).toHaveBeenCalledWith(updated);
    expect(store.getState().applications.items).toEqual([updated]);
  });

  it('ignores update for a missing application', async () => {
    const missing = { ...sampleApplication, id: 999, comment: 'Нет такой' };
    ApplicationsAPI.update.mockReturnValue(missing);

    const store = createTestStore();
    await store.dispatch(updateApplication(missing));

    expect(store.getState().applications.items).toEqual([]);
  });

  it('sets error when update is rejected', async () => {
    ApplicationsAPI.update.mockImplementation(() => {
      throw new Error('Application not found');
    });

    const store = createTestStore();
    await store.dispatch(updateApplication(sampleApplication));

    expect(store.getState().applications.error).toBe('Application not found');
  });

  it('deletes an application', async () => {
    const second = { ...sampleApplication, id: 2 };
    ApplicationsAPI.fetchAll.mockResolvedValue([sampleApplication, second]);
    ApplicationsAPI.delete.mockReturnValue(true);

    const store = createTestStore();
    await store.dispatch(fetchApplications());
    await store.dispatch(deleteApplication(1));

    expect(ApplicationsAPI.delete).toHaveBeenCalledWith(1);
    expect(store.getState().applications.items).toEqual([second]);
  });

  it('sets error when delete is rejected', async () => {
    ApplicationsAPI.fetchAll.mockResolvedValue([sampleApplication]);
    ApplicationsAPI.delete.mockImplementation(() => {
      throw new Error('Ошибка удаления');
    });

    const store = createTestStore();
    await store.dispatch(fetchApplications());
    await store.dispatch(deleteApplication(1));

    expect(store.getState().applications.error).toBe('Ошибка удаления');
    expect(store.getState().applications.items).toEqual([sampleApplication]);
  });
});
