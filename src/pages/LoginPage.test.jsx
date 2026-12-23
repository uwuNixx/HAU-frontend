import { jest, describe, it, expect } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginPage from './LoginPage';

describe('LoginPage', () => {
  it('shows validation errors when the form is submitted empty', async () => {
    const user = userEvent.setup();
    const onLogin = jest.fn();
    render(<LoginPage onLogin={onLogin} />);

    await user.click(screen.getByRole('button', { name: 'Войти' }));

    expect(screen.getByText('Введите логин')).toBeInTheDocument();
    expect(screen.getByText('Введите пароль')).toBeInTheDocument();
    expect(onLogin).not.toHaveBeenCalled();
  });

  it('requires a password of at least 4 characters', async () => {
    const user = userEvent.setup();
    const onLogin = jest.fn();
    render(<LoginPage onLogin={onLogin} />);

    await user.type(screen.getByLabelText('Логин'), 'admin');
    await user.type(screen.getByLabelText('Пароль'), '123');
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    expect(screen.getByText('Пароль должен быть не короче 4 символов')).toBeInTheDocument();
    expect(onLogin).not.toHaveBeenCalled();
  });

  it('shows an error when the credentials are invalid', async () => {
    const user = userEvent.setup();
    const onLogin = jest.fn().mockReturnValue(false);
    render(<LoginPage onLogin={onLogin} />);

    await user.type(screen.getByLabelText('Логин'), 'admin');
    await user.type(screen.getByLabelText('Пароль'), 'wrong');
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    expect(onLogin).toHaveBeenCalledWith({ login: 'admin', password: 'wrong' });
    expect(screen.getByText('Неверный логин или пароль')).toBeInTheDocument();
  });

  it('submits trimmed login and clears the error on success', async () => {
    const user = userEvent.setup();
    const onLogin = jest.fn().mockReturnValue(true);
    render(<LoginPage onLogin={onLogin} />);

    await user.type(screen.getByLabelText('Логин'), '  resident  ');
    await user.type(screen.getByLabelText('Пароль'), '12345');
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    expect(onLogin).toHaveBeenCalledWith({ login: 'resident', password: '12345' });
    expect(screen.queryByText('Неверный логин или пароль')).not.toBeInTheDocument();
  });
});
