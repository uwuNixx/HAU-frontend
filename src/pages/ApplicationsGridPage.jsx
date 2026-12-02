import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { flexRender } from '@tanstack/react-table';
import {
  getCoreRowModel,
  legacyCreateColumnHelper as createColumnHelper,
  useLegacyTable as useReactTable,
} from '@tanstack/react-table/legacy';
import ApplicationForm from '../components/ApplicationsForm';
import ApplicationSpinner from '../components/ApplicationSpinner';
import {
  fetchApplications,
  createApplication,
  deleteApplication,
} from '../features/applications/applicationsThunks';
import {
  selectApplicationsItems,
  selectApplicationsStatus,
  selectApplicationsError,
} from '../features/applications/applicationsSelectors';

const columnHelper = createColumnHelper();

export default function ApplicationsGridPage() {
  const dispatch = useDispatch();
  const applications = useSelector(selectApplicationsItems);
  const status = useSelector(selectApplicationsStatus);
  const error = useSelector(selectApplicationsError);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchApplications());
    }
  }, [status, dispatch]);

  const handleAdd = (data) => {
    dispatch(createApplication(data));
  };

  const columns = useMemo(
    () => [
      columnHelper.accessor('id', {
        header: '№',
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor('type', {
        header: 'Тип',
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor('comment', {
        header: 'Комментарий',
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor('status', {
        header: 'Статус',
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor('dueDate', {
        header: 'Срок',
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor('linkedDispatcher', {
        header: 'Диспетчер',
        cell: (info) => info.getValue(),
      }),
      columnHelper.display({
        id: 'actions',
        header: 'Действия',
        cell: (info) => (
          <button
            className="btn-delete"
            type="button"
            onClick={() => dispatch(deleteApplication(info.row.original.id))}
          >
            Удалить
          </button>
        ),
      }),
    ],
    [dispatch]
  );

  const table = useReactTable({
    data: applications,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  let content;
  if (status === 'loading') {
    content = <ApplicationSpinner />;
  } else if (status === 'failed') {
    content = (
      <div className="form-error" role="alert">
        <p>Ошибка загрузки заявок: {error}</p>
        <button className="btn-add" type="button" onClick={() => dispatch(fetchApplications())}>
          Повторить
        </button>
      </div>
    );
  } else {
    content = (
      <table className="app-table">
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th key={header.id}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>Заявок пока нет</td>
            </tr>
          ) : (
            table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    );
  }

  return (
    <>
      <ApplicationForm onAdd={handleAdd} />

      <div className="page-links">
        <Link className="btn-view-mode" to="/">
          Назад к основной странице
        </Link>
      </div>

      <h1>Applications (TanStack Table)</h1>
      {content}
    </>
  );
}
