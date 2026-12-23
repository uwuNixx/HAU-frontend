import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import ApplicationsGridPage from './ApplicationsGridPage';
import applicationsReducer from '../features/applications/applicationsSlice';
import ApplicationsAPI from '../api/ApplicationsAPI';

jest.mock('../api/ApplicationsAPI', () => ({
  __esModule: true,
  default: {
    fetchAll: jest.fn(),
    add: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}));

const firstApplication = {
  id: 1,
  type: 'Сантехника',
  comment: 'Капает кран',
  status: 'Не рассмотрено',
  dueDate: '27.09.2026',
  linkedDispatcher: '-',
};

const renderPage = () => {
  const store = configureStore({
    reducer: { applications: applicationsReducer },
  });

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/applications/grid']}>
        <ApplicationsGridPage />
      </MemoryRouter>
    </Provider>
  );

  return store;
};

describe('ApplicationsGridPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows a confirmation dialog and deletes after confirmation', async () => {
    const user = userEvent.setup();
    ApplicationsAPI.fetchAll.mockResolvedValue([firstApplication]);
    ApplicationsAPI.delete.mockReturnValue(true);

    renderPage();

    expect(await screen.findByText('Капает кран')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Удалить' }));

    const dialog = await screen.findByRole('dialog');
    expect(
      within(dialog).getByText('Вы уверены, что хотите удалить заявку №1?')
    ).toBeInTheDocument();
    expect(ApplicationsAPI.delete).not.toHaveBeenCalled();

    await user.click(within(dialog).getByRole('button', { name: 'Удалить' }));

    await waitFor(() => {
      expect(screen.queryByText('Капает кран')).not.toBeInTheDocument();
    });
    expect(ApplicationsAPI.delete).toHaveBeenCalledWith(1);
  });

  it('keeps the application when deletion is cancelled', async () => {
    const user = userEvent.setup();
    ApplicationsAPI.fetchAll.mockResolvedValue([firstApplication]);

    renderPage();

    expect(await screen.findByText('Капает кран')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Удалить' }));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Отмена' }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(ApplicationsAPI.delete).not.toHaveBeenCalled();
    expect(screen.getByText('Капает кран')).toBeInTheDocument();
  });
});
