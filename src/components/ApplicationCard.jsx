import { useState } from 'react';

const toInputDate = (displayDate) => {
  if (!displayDate || displayDate === '-') return '';
  const parts = displayDate.split('.');
  if (parts.length !== 3) return '';
  const [day, month, year] = parts;
  return `${year}-${month}-${day}`;
};

const toDisplayDate = (isoDate) => {
  if (!isoDate) return '-';
  const [year, month, day] = isoDate.split('-');
  if (!year || !month || !day) return isoDate;
  return `${day}.${month}.${year}`;
};

export default function ApplicationCard({ application, onDelete, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    type: application.type,
    comment: application.comment,
    status: application.status,
    dueDate: toInputDate(application.dueDate),
    linkedDispatcher: application.linkedDispatcher,
  });

  const handleDelete = () => {
    onDelete(application.id);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEdit = () => {
    setForm({
      type: application.type,
      comment: application.comment,
      status: application.status,
      dueDate: toInputDate(application.dueDate),
      linkedDispatcher: application.linkedDispatcher,
    });
    setEditing(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (onUpdate) {
      onUpdate({
        ...application,
        type: form.type,
        comment: form.comment.trim(),
        status: form.status,
        dueDate: form.dueDate ? toDisplayDate(form.dueDate) : application.dueDate,
        linkedDispatcher: form.linkedDispatcher,
      });
    }
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="card application-card editing">
        <form className="card-form app-form" onSubmit={handleSubmit}>
          <div className="field">
            <label>Тип</label>
            <select name="type" value={form.type} onChange={handleChange}>
              <option value="Сантехника">Сантехника</option>
              <option value="Электрика">Электрика</option>
              <option value="Обслуживание лифтов">Обслуживание лифтов</option>
            </select>
          </div>
          <div className="field">
            <label>Комментарий</label>
            <input
              name="comment"
              type="text"
              required
              value={form.comment}
              onChange={handleChange}
            />
          </div>
          <div className="field">
            <label>Статус</label>
            <select name="status" value={form.status} onChange={handleChange}>
              <option value="Не рассмотрено">Не рассмотрено</option>
              <option value="Рассмотрено">Рассмотрено</option>
              <option value="Выполнено">Выполнено</option>
            </select>
          </div>
          <div className="field">
            <label>Срок</label>
            <input name="dueDate" type="date" value={form.dueDate} onChange={handleChange} />
          </div>
          <div className="field">
            <label>Диспетчер</label>
            <input
              name="linkedDispatcher"
              type="text"
              value={form.linkedDispatcher}
              onChange={handleChange}
            />
          </div>
          <button className="btn-add" type="submit">Сохранить</button>
          <button className="btn-delete" type="button" onClick={() => setEditing(false)}>
            Отмена
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="card application-card">
      <div className="card-header">
        <span>#{application.id} - {application.type} </span>
        <div>
          {onUpdate && (
            <button className="btn-view-mode" type="button" onClick={handleEdit} title="Изменить">
              Изменить
            </button>
          )}
          <button className="btn-delete" type="button" onClick={handleDelete} title="Удалить">
            ✕
          </button>
        </div>
      </div>
      <div className="card-body">
        <p><strong>Комментарий:</strong> {application.comment}</p>
        <p><strong>Статус:</strong> {application.status}</p>
        <p><strong>Срок:</strong> {application.dueDate}</p>
        <p><strong>Диспетчер:</strong> {application.linkedDispatcher}</p>
      </div>
    </div>
  );
}