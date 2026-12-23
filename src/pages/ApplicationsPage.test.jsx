import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import ApplicationsPage from './ApplicationsPage';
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

const secondApplication = {
  id: 2,
  type: 'Электрика',
  comment: 'Мигает свет',
  status: 'Рассмотрено',
  dueDate: '28.09.2026',
  linkedDispatcher: '147613',
};

const renderPage = () => {
  const store = configureStore({
    reducer: { applications: applicationsReducer },
  });

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/']}>
        <ApplicationsPage />
      </MemoryRouter>
    </Provider>
  );

  return store;
};

describe('ApplicationsPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows a spinner while loading and then renders applications', async () => {
    let resolveRequest;
    ApplicationsAPI.fetchAll.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      })
    );

    renderPage();

    expect(screen.getByText('Загрузка данных для таблицы...')).toBeInTheDocument();

    await act(async () => {
      resolveRequest([firstApplication, secondApplication]);
    });

    expect(await screen.findByText('Капает кран')).toBeInTheDocument();
    expect(screen.getByText('Мигает свет')).toBeInTheDocument();
    expect(ApplicationsAPI.fetchAll).toHaveBeenCalledTimes(1);
  });

  it('shows an error message and retries loading', async () => {
    const user = userEvent.setup();
    ApplicationsAPI.fetchAll
      .mockRejectedValueOnce(new Error('Сервер недоступен'))
      .mockResolvedValueOnce([firstApplication]);

    renderPage();

    expect(await screen.findByText(/Ошибка загрузки заявок: Сервер недоступен/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Повторить' }));

    expect(await screen.findByText('Капает кран')).toBeInTheDocument();
    expect(ApplicationsAPI.fetchAll).toHaveBeenCalledTimes(2);
  });

  it('creates a new application through the form', async () => {
    const user = userEvent.setup();
    const created = {
      id: 7,
      type: 'Электрика',
      comment: 'Новая заявка',
      status: 'Не рассмотрено',
      dueDate: '31.12.2026',
      linkedDispatcher: '-',
    };
    ApplicationsAPI.fetchAll.mockResolvedValue([firstApplication]);
    ApplicationsAPI.add.mockReturnValue(created);

    renderPage();

    expect(await screen.findByText('Капает кран')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Тип заявки'), 'Электрика');
    await user.type(screen.getByLabelText('Комментарий'), 'Новая заявка');
    fireEvent.change(screen.getByLabelText('Срок'), { target: { value: '2026-12-31' } });
    await user.click(screen.getByRole('button', { name: 'Добавить' }));

    expect(await screen.findByText('Новая заявка')).toBeInTheDocument();
    expect(ApplicationsAPI.add).toHaveBeenCalledWith({
      type: 'Электрика',
      comment: 'Новая заявка',
      status: 'Не рассмотрено',
      dueDate: '31.12.2026',
      linkedDispatcher: '-',
    });
  });

  it('switches to cards view and deletes an application', async () => {
    const user = userEvent.setup();
    ApplicationsAPI.fetchAll.mockResolvedValue([firstApplication]);
    ApplicationsAPI.delete.mockReturnValue(true);

    renderPage();

    expect(await screen.findByText('Капает кран')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Карточки' }));

    expect(screen.getByText('#1 - Сантехника')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Таблица' })).toBeInTheDocument();

    await user.click(screen.getByTitle('Удалить'));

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
    expect(screen.queryByText('#1 - Сантехника')).not.toBeInTheDocument();
  });

  it('does not delete an application when confirmation is cancelled', async () => {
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
