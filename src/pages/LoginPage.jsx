import { useState } from 'react';

const INITIAL_FORM = {
  login: '',
  password: '',
};

export default function LoginPage({ onLogin }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prevForm) => ({ ...prevForm, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const errors = {};
    if (!form.login.trim()) errors.login = 'Введите логин';
    if (!form.password.trim()) {
      errors.password = 'Введите пароль';
    } else if (form.password.trim().length < 4) {
      errors.password = 'Пароль должен быть не короче 4 символов';
    }
    return errors;
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    const isLoggedIn = onLogin({
      login: form.login.trim(),
      password: form.password,
    });

    if (!isLoggedIn) {
      setError('Неверный логин или пароль');
      return;
    }

    setError('');
    setForm(INITIAL_FORM);
  };

  return (
    <>
      <h1>Вход в систему</h1>

      <form className="app-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="login">Логин</label>
          <input
            id="login"
            name="login"
            type="text"
            placeholder="Введите логин"
            value={form.login}
            onChange={handleChange}
          />
          {fieldErrors.login && <span className="field-error">{fieldErrors.login}</span>}
        </div>

        <div className="field">
          <label htmlFor="password">Пароль</label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="Введите пароль"
            value={form.password}
            onChange={handleChange}
          />
          {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
        </div>

        <button className="btn-add" type="submit">
          Войти
        </button>
      </form>

      {error && <p className="form-error">{error}</p>}
    </>
  );
}
