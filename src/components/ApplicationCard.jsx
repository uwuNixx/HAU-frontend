import { useState } from 'react';

export default function ApplicationCard({ application, onDelete }) {
  const [editing, setEditing] = useState(false);

  const handleDelete = () => {
    onDelete(application.id);
  };

  if (editing) {
    return (
      <div className="card editing">
        <form
          className="card-form"
          onSubmit={(e) => {
            e.preventDefault();
            setEditing(false);
          }}
        >
          <div className="field">
            <label>Тип</label>
            <select>
              <option value="Сантехника">Сантехника</option>
              <option value="Электрика">Электрика</option>
              <option value="Обслуживание лифтов">Обслуживание лифтов</option>
            </select>
          </div>
          <div className="field">
            <label>Комментарий</label>
            <input type="text" placeholder="Комментарий" />
          </div>
          <div className="field">
            <label>Срок</label>
            <input type="date" />
          </div>
          <button type="submit">Сохранить</button>
          <button type="button" onClick={() => setEditing(false)}> отмена</button>
        </form>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <span>#{application.id} - {application.type} </span>
        <button
          className="btn-delete"
          onClick={handleDelete}
          title="Удалить"
        >
          ✕
        </button>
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