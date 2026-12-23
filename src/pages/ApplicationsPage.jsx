import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import ApplicationForm from '../components/ApplicationsForm';
import ApplicationTable from '../components/ApplicationsTable';
import ApplicationCard from '../components/ApplicationCard';
import ApplicationSpinner from '../components/ApplicationSpinner';
import ConfirmDeleteDialog from '../components/ConfirmDeleteDialog';
import {
  fetchApplications,
  createApplication,
  deleteApplication,
  updateApplication,
} from '../features/applications/applicationsThunks';
import {
  selectApplicationsItems,
  selectApplicationsStatus,
  selectApplicationsError,
} from '../features/applications/applicationsSelectors';

export default function ApplicationsPage() {
  const dispatch = useDispatch();
  const applications = useSelector(selectApplicationsItems);
  const status = useSelector(selectApplicationsStatus);
  const error = useSelector(selectApplicationsError);
  const [viewMode, setViewMode] = useState('table');
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchApplications());
    }
  }, [status, dispatch]);

  const handleAdd = (data) => {
    dispatch(createApplication(data));
  };

  const handleDeleteRequest = (id) => {
    setPendingDeleteId(id);
  };

  const handleConfirmDelete = () => {
    if (pendingDeleteId === null) return;
    dispatch(deleteApplication(pendingDeleteId));
    setPendingDeleteId(null);
  };

  const handleUpdate = (application) => {
    dispatch(updateApplication(application));
  };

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
  } else if (viewMode === 'cards') {
    content = (
      <>
        <div className="view-mode-switcher">
          <button
            className="btn-view-mode"
            type="button"
            onClick={() => setViewMode('table')}
            style={{ background: '#851717', color: 'white' }}
          >
            Таблица
          </button>
        </div>
        {applications.map((application) => (
          <ApplicationCard
            key={application.id}
            application={application}
            onDelete={handleDeleteRequest}
            onUpdate={handleUpdate}
            className="application-card"
          />
        ))}
      </>
    );
  } else {
    content = (
      <>
        <div className="view-mode-switcher">
          <button
            className="btn-view-mode"
            type="button"
            onClick={() => setViewMode('cards')}
            style={{ background: '#851717', color: 'white' }}
          >
            Карточки
          </button>
        </div>
        <ApplicationTable applications={applications} onDelete={handleDeleteRequest} />
      </>
    );
  }

  return (
    <>
      <ApplicationForm onAdd={handleAdd} />

      <div className="page-links">
        <Link className="btn-view-mode" to="/applications/grid">
          Открыть таблицу (библиотека)
        </Link>
      </div>

      <h1>Applications</h1>
      {content}

      <ConfirmDeleteDialog
        open={pendingDeleteId !== null}
        message={
          pendingDeleteId !== null
            ? `Вы уверены, что хотите удалить заявку №${pendingDeleteId}?`
            : ''
        }
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
