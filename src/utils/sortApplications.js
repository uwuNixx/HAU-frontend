export const SORTABLE_COLUMNS = {
  id: { type: 'number', defaultDirection: 'asc' },
  type: { type: 'text', defaultDirection: 'asc' },
  comment: { type: 'text', defaultDirection: 'asc' },
  status: { type: 'text', defaultDirection: 'asc' },
  dueDate: { type: 'date', defaultDirection: 'desc' },
  linkedDispatcher: { type: 'text', defaultDirection: 'asc' },
};

export function getNextSort(currentSort, column) {
  if (currentSort && currentSort.column === column) {
    return {
      column,
      direction: currentSort.direction === 'asc' ? 'desc' : 'asc',
    };
  }

  return {
    column,
    direction: SORTABLE_COLUMNS[column].defaultDirection,
  };
}

export function parseDisplayDate(value) {
  if (typeof value !== 'string') return null;

  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value.trim());
  if (!match) return null;

  const [, day, month, year] = match;
  return Date.UTC(Number(year), Number(month) - 1, Number(day));
}

function compareValues(a, b, type) {
  if (type === 'number') {
    return Number(a) - Number(b);
  }

  if (type === 'date') {
    const dateA = parseDisplayDate(a);
    const dateB = parseDisplayDate(b);

    if (dateA !== null && dateB !== null) return dateA - dateB;
    if (dateA !== null) return 1;
    if (dateB !== null) return -1;
    return 0;
  }

  return String(a ?? '').localeCompare(String(b ?? ''), 'ru', {
    numeric: true,
    sensitivity: 'base',
  });
}

export function sortApplications(applications, sortConfig) {
  if (!sortConfig) return applications;

  const columnConfig = SORTABLE_COLUMNS[sortConfig.column];
  if (!columnConfig) return applications;

  const factor = sortConfig.direction === 'desc' ? -1 : 1;

  return [...applications].sort((a, b) => {
    const result = compareValues(
      a[sortConfig.column],
      b[sortConfig.column],
      columnConfig.type
    );

    if (result !== 0) return result * factor;
    return a.id - b.id;
  });
}
