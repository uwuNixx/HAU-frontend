import { createSelector } from '@reduxjs/toolkit';

export const selectApplicationsState = (state) => state.applications;

export const selectApplicationsItems = createSelector(
  [selectApplicationsState],
  (applicationsState) => applicationsState.items
);

export const selectApplicationsStatus = createSelector(
  [selectApplicationsState],
  (applicationsState) => applicationsState.status
);

export const selectApplicationsError = createSelector(
  [selectApplicationsState],
  (applicationsState) => applicationsState.error
);

export const selectIsApplicationsLoading = createSelector(
  [selectApplicationsStatus],
  (status) => status === 'loading'
);

export const selectIsApplicationsFailed = createSelector(
  [selectApplicationsStatus],
  (status) => status === 'failed'
);

export const selectApplicationsCount = createSelector(
  [selectApplicationsItems],
  (items) => items.length
);

export const selectApplicationsByStatus = createSelector(
  [selectApplicationsItems],
  (items) =>
    items.reduce((acc, item) => {
      acc[item.status] = (acc[item.status] || 0) + 1;
      return acc;
    }, {})
);
