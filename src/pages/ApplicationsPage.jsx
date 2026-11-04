import { useEffect, useState } from 'react';
import ApplicationsAPI from '../api/ApplicationsAPI';
import ApplicationForm from '../components/ApplicationsForm';
import ApplicationTable from '../components/ApplicationsTable';
import ApplicationCard from '../components/ApplicationCard';
import ApplicationSpinner from '../components/ApplicationSpinner';


export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('table');

  useEffect(() => {
    let cancelled = false;

    ApplicationsAPI.fetchAll().then((items) => {
      if (!cancelled) {
        setApplications(items);
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleAdd = (data) => {
    ApplicationsAPI.add(data);
    setApplications([...ApplicationsAPI.all()]);
  };

  const handleDelete = (id) => {
    ApplicationsAPI.delete(id);
    setApplications([...ApplicationsAPI.all()]);
  };

  const handleViewModeChange = (mode) => {
    setViewMode(mode);
  };

  if (loading) {
    return (
      <>
        <ApplicationForm onAdd={handleAdd} />
        <h1>Applications</h1>
        <ApplicationSpinner />
      </>
    );
  }

    if (viewMode === 'cards') {
    return (
      <>
        <div className="view-mode-switcher">
          <button
            className="btn-view-mode"
            onClick={() => handleViewModeChange('table')}
            style={{ background: '#851717', color: 'white' }}
          >
            Таблица
          </button>
        </div>
        <h1>Applications</h1>
        {applications.map((application) => (
          <ApplicationCard
            key={application.id}
            application={application}
            onDelete={handleDelete}
            className="application-card"
          />
        ))}
      </>
    );
  }


    return (
      <>
        <div className="view-mode-switcher">
          <button
            className="btn-view-mode"
            onClick={() => handleViewModeChange('cards')}
            style={{ background: '#851717', color: 'white' }}
          >
            Карточки
          </button>
        </div>
        <h1>Applications</h1>
        <ApplicationTable applications={applications} onDelete={handleDelete} />
      </>
    );
}
