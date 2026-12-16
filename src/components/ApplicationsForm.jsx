import { useState } from 'react';

const INITIAL_FORM = {
  type: 'Сантехника',
  comment: '',
  dueDate: '',
};

const toDisplayDate = (isoDate) => {
  const [year, month, day] = isoDate.split('-');
  return `${day}.${month}.${year}`;
};

function validate(form) {
  const errors = {};

  if (!form.comment.trim()) {
    errors.comment = 'Комментарий обязателен';
  } else if (form.comment.trim().length < 3) {
    errors.comment = 'Минимум 3 символа';
  }

  if (!form.dueDate) {
    errors.dueDate = 'Укажите срок';
  }

  return errors;
}

export default function ApplicationsForm({ onAdd }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prevForm) => ({ ...prevForm, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    onAdd({
      type: form.type,
      comment: form.comment.trim(),
      status: 'Не рассмотрено',
      dueDate: toDisplayDate(form.dueDate),
      linkedDispatcher: '-',
    });

    setForm(INITIAL_FORM);
  };

  return (
    <form className="app-form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="type">Тип заявки</label>
        <select id="type" name="type" value={form.type} onChange={handleChange}>
          <option value="Сантехника">Сантехника</option>
          <option value="Электрика">Электрика</option>
          <option value="Обслуживание лифтов">Обслуживание лифтов</option>
        </select>
      </div>

      <div className="field">
        <label htmlFor="comment">Комментарий</label>
        <input
          id="comment"
          name="comment"
          type="text"
          placeholder="Комментарий"
          value={form.comment}
          onChange={handleChange}
        />
        {errors.comment && <span className="field-error">{errors.comment}</span>}
      </div>

      <div className="field">
        <label htmlFor="dueDate">Срок</label>
        <input
          id="dueDate"
          name="dueDate"
          type="date"
          value={form.dueDate}
          onChange={handleChange}
        />
        {errors.dueDate && <span className="field-error">{errors.dueDate}</span>}
      </div>

      <button className="btn-add" type="submit">
        Добавить
      </button>
    </form>
  );
}

