import { jest, describe, it, expect } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ApplicationsForm from './ApplicationsForm';

describe('ApplicationsForm', () => {
  it('validates comment and due date', async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn();
    render(<ApplicationsForm onAdd={onAdd} />);

    await user.click(screen.getByRole('button', { name: 'Добавить' }));

    expect(screen.getByText('Комментарий обязателен')).toBeInTheDocument();
    expect(screen.getByText('Укажите срок')).toBeInTheDocument();
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('requires the comment to be at least 3 characters long', async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn();
    render(<ApplicationsForm onAdd={onAdd} />);

    await user.type(screen.getByLabelText('Комментарий'), 'ab');
    await user.click(screen.getByRole('button', { name: 'Добавить' }));

    expect(screen.getByText('Минимум 3 символа')).toBeInTheDocument();
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('submits a new application with default status and dispatcher', async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn();
    render(<ApplicationsForm onAdd={onAdd} />);

    await user.selectOptions(screen.getByLabelText('Тип заявки'), 'Электрика');
    await user.type(screen.getByLabelText('Комментарий'), '  Не горит лампа  ');
    fireEvent.change(screen.getByLabelText('Срок'), { target: { value: '2026-12-31' } });
    await user.click(screen.getByRole('button', { name: 'Добавить' }));

    expect(onAdd).toHaveBeenCalledWith({
      type: 'Электрика',
      comment: 'Не горит лампа',
      status: 'Не рассмотрено',
      dueDate: '31.12.2026',
      linkedDispatcher: '-',
    });
  });

  it('resets the form after a successful submit', async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn();
    render(<ApplicationsForm onAdd={onAdd} />);

    await user.type(screen.getByLabelText('Комментарий'), 'Протечка');
    fireEvent.change(screen.getByLabelText('Срок'), { target: { value: '2026-12-31' } });
    await user.click(screen.getByRole('button', { name: 'Добавить' }));

    expect(screen.getByLabelText('Комментарий')).toHaveValue('');
    expect(screen.getByLabelText('Срок')).toHaveValue('');
  });
});
