import { describe, it, expect } from '@jest/globals';
import {
  selectApplicationsState,
  selectApplicationsItems,
  selectApplicationsStatus,
  selectApplicationsError,
  selectIsApplicationsLoading,
  selectIsApplicationsFailed,
  selectApplicationsCount,
  selectApplicationsByStatus,
} from './applicationsSelectors';

const items = [
  { id: 1, status: 'Не рассмотрено' },
  { id: 2, status: 'Не рассмотрено' },
  { id: 3, status: 'Выполнено' },
];

const createState = (overrides = {}) => ({
  applications: {
    items,
    status: 'succeeded',
    error: null,
    ...overrides,
  },
});

describe('applicationsSelectors', () => {
  it('selects the applications slice', () => {
    const state = createState();

    expect(selectApplicationsState(state)).toBe(state.applications);
    expect(selectApplicationsItems(state)).toBe(items);
    expect(selectApplicationsStatus(state)).toBe('succeeded');
    expect(selectApplicationsError(state)).toBeNull();
  });

  it('returns loading and failed flags for the matching status', () => {
    const loadingState = createState({ status: 'loading' });
    const failedState = createState({ status: 'failed' });

    expect(selectIsApplicationsLoading(loadingState)).toBe(true);
    expect(selectIsApplicationsFailed(loadingState)).toBe(false);
    expect(selectIsApplicationsLoading(failedState)).toBe(false);
    expect(selectIsApplicationsFailed(failedState)).toBe(true);
  });

  it('counts applications', () => {
    expect(selectApplicationsCount(createState())).toBe(3);
    expect(selectApplicationsCount(createState({ items: [] }))).toBe(0);
  });

  it('groups applications by status', () => {
    expect(selectApplicationsByStatus(createState())).toEqual({
      'Не рассмотрено': 2,
      Выполнено: 1,
    });
  });

  it('memoizes derived selectors for the same state', () => {
    const state = createState();

    expect(selectApplicationsItems(state)).toBe(selectApplicationsItems(state));
    expect(selectApplicationsByStatus(state)).toBe(selectApplicationsByStatus(state));
  });

  it('recomputes derived selectors when items change', () => {
    const state = createState();
    const nextState = createState({
      items: [{ id: 4, status: 'Рассмотрено' }],
    });

    expect(selectApplicationsByStatus(state)).toEqual({
      'Не рассмотрено': 2,
      Выполнено: 1,
    });
    expect(selectApplicationsByStatus(nextState)).toEqual({ Рассмотрено: 1 });
  });
});
