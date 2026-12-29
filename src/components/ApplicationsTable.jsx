import { useState } from 'react';
import { getNextSort, sortApplications } from '../utils/sortApplications';

const COLUMNS = [
  { key: 'id', label: '№' },
  { key: 'type', label: 'Тип' },
  { key: 'comment', label: 'Комментарий' },
  { key: 'status', label: 'Статус' },
  { key: 'dueDate', label: 'Срок' },
  { key: 'linkedDispatcher', label: 'Диспетчер' },
];

const ariaSortValue = (direction) => {
  if (direction === 'asc') return 'ascending';
  if (direction === 'desc') return 'descending';
  return 'none';
};

export default function ApplicationsTable({ applications, onDelete }) {
  const [sortConfig, setSortConfig] = useState(null);

  if (applications.length === 0) {
    return <p>Заявок пока нет</p>;
  }

  const sortedApplications = sortApplications(applications, sortConfig);

  const handleSort = (column) => {
    setSortConfig((prev) => getNextSort(prev, column));
  };

  return (
    <table className="app-table">
      <thead>
        <tr>
          {COLUMNS.map(({ key, label }) => {
            const isActive = sortConfig?.column === key;
            const indicator = isActive
              ? sortConfig.direction === 'asc'
                ? '▲'
                : '▼'
              : '';

            return (
              <th
                key={key}
                aria-sort={isActive ? ariaSortValue(sortConfig.direction) : 'none'}
              >
                <button
                  className="sort-button"
                  type="button"
                  onClick={() => handleSort(key)}
                >
                  {label}
                  {indicator && (
                    <span className="sort-indicator" aria-hidden="true">
                      {indicator}
                    </span>
                  )}
                </button>
              </th>
            );
          })}
          <th>Действия</th>
        </tr>
      </thead>
      <tbody>
        {sortedApplications.map((application) => (
          <tr key={application.id}>
            <td>{application.id}</td>
            <td>{application.type}</td>
            <td>{application.comment}</td>
            <td>{application.status}</td>
            <td>{application.dueDate}</td>
            <td>{application.linkedDispatcher}</td>
            <td>
              <button
                className="btn-delete"
                type="button"
                onClick={() => onDelete(application.id)}
              >
                Удалить
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
