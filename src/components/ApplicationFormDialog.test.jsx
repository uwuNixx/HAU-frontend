import { jest, describe, it, expect } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react';
import ApplicationFormDialog from './ApplicationFormDialog';

describe('ApplicationFormDialog', () => {
  it('validates required fields in create mode', () => {
    const onClose = jest.fn();
    const onSubmit = jest.fn();
    render(
      <ApplicationFormDialog
        open
        onClose={onClose}
        onSubmit={onSubmit}
        initialData={null}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Добавить' }));

    expect(screen.getByText('Комментарий обязателен')).toBeInTheDocument();
    expect(screen.getByText('Укажите срок')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('submits a new application with default status and dispatcher', () => {
    const onClose = jest.fn();
    const onSubmit = jest.fn();
    render(
      <ApplicationFormDialog
        open
        onClose={onClose}
        onSubmit={onSubmit}
        initialData={null}
      />
    );

    fireEvent.change(screen.getByLabelText('Комментарий'), {
      target: { value: '  Протечка  ' },
    });
    fireEvent.change(screen.getByLabelText('Срок'), {
      target: { value: '2026-12-31' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Добавить' }));

    expect(onSubmit).toHaveBeenCalledWith({
      type: 'Сантехника',
      comment: 'Протечка',
      status: 'Не рассмотрено',
      dueDate: '31.12.2026',
      linkedDispatcher: '-',
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('rejects a comment shorter than 3 characters', () => {
    const onSubmit = jest.fn();
    render(
      <ApplicationFormDialog
        open
        onClose={jest.fn()}
        onSubmit={onSubmit}
        initialData={null}
      />
    );

    fireEvent.change(screen.getByLabelText('Комментарий'), { target: { value: 'ab' } });
    fireEvent.change(screen.getByLabelText('Срок'), {
      target: { value: '2026-12-31' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Добавить' }));

    expect(
      screen.getByText('Комментарий должен быть не короче 3 символов')
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('prefills fields and submits updated data in edit mode', () => {
    const onClose = jest.fn();
    const onSubmit = jest.fn();
    const initialData = {
      id: 3,
      type: 'Обслуживание лифтов',
      comment: 'Старый комментарий',
      status: 'Выполнено',
      dueDate: '17.09.2026',
      linkedDispatcher: '147209',
    };

    render(
      <ApplicationFormDialog
        open
        onClose={onClose}
        onSubmit={onSubmit}
        initialData={initialData}
      />
    );

    expect(screen.getByRole('button', { name: 'Сохранить' })).toBeInTheDocument();
    expect(screen.getByLabelText('Срок')).toHaveValue('2026-09-17');
    expect(screen.getByLabelText('Диспетчер')).toHaveValue('147209');

    fireEvent.change(screen.getByLabelText('Комментарий'), {
      target: { value: 'Обновлённый комментарий' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));

    expect(onSubmit).toHaveBeenCalledWith({
      ...initialData,
      comment: 'Обновлённый комментарий',
      status: 'Выполнено',
      dueDate: '17.09.2026',
      linkedDispatcher: '147209',
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
