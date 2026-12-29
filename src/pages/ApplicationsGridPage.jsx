import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Typography,
} from '@mui/material';
import ApplicationFormDialog from '../components/ApplicationFormDialog';
import ConfirmDeleteDialog from '../components/ConfirmDeleteDialog';
import { getNextSort, sortApplications } from '../utils/sortApplications';
import {
  fetchApplications,
  createApplication,
  updateApplication,
  deleteApplication,
} from '../features/applications/applicationsThunks';
import {
  selectApplicationsItems,
  selectApplicationsStatus,
  selectApplicationsError,
} from '../features/applications/applicationsSelectors';

const COLUMNS = [
  { key: 'id', label: '№' },
  { key: 'type', label: 'Тип' },
  { key: 'comment', label: 'Комментарий' },
  { key: 'status', label: 'Статус' },
  { key: 'dueDate', label: 'Срок' },
  { key: 'linkedDispatcher', label: 'Диспетчер' },
];

export default function ApplicationsGridPage() {
  const dispatch = useDispatch();
  const applications = useSelector(selectApplicationsItems);
  const status = useSelector(selectApplicationsStatus);
  const error = useSelector(selectApplicationsError);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingApplication, setEditingApplication] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [sortConfig, setSortConfig] = useState(null);

  const sortedApplications = sortApplications(applications, sortConfig);

  const handleSort = (column) => {
    setSortConfig((prev) => getNextSort(prev, column));
  };

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchApplications());
    }
  }, [status, dispatch]);

  const openCreateDialog = () => {
    setEditingApplication(null);
    setIsDialogOpen(true);
  };

  const openEditDialog = (application) => {
    setEditingApplication(application);
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingApplication(null);
  };

  const handleSubmit = (data) => {
    if (editingApplication) {
      dispatch(updateApplication({ ...editingApplication, ...data }));
    } else {
      dispatch(createApplication(data));
    }
  };

  const handleDeleteRequest = (id) => {
    setPendingDeleteId(id);
  };

  const handleConfirmDelete = () => {
    if (pendingDeleteId === null) return;
    dispatch(deleteApplication(pendingDeleteId));
    setPendingDeleteId(null);
  };

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h4">Заявки (Material UI)</Typography>
        <Stack direction="row" spacing={1}>
          <Button component={RouterLink} to="/" variant="outlined">
            К основной странице
          </Button>
          <Button variant="contained" onClick={openCreateDialog}>
            Добавить заявку
          </Button>
        </Stack>
      </Stack>

      {status === 'loading' && (
        <Stack direction="row" spacing={1} alignItems="center">
          <CircularProgress size={24} />
          <Typography>Загрузка заявок...</Typography>
        </Stack>
      )}

      {status === 'failed' && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => dispatch(fetchApplications())}>
              Повторить
            </Button>
          }
        >
          Ошибка загрузки заявок: {error}
        </Alert>
      )}

      {status !== 'loading' && status !== 'failed' && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                {COLUMNS.map(({ key, label }) => {
                  const isActive = sortConfig?.column === key;
                  const direction = isActive ? sortConfig.direction : 'asc';

                  return (
                    <TableCell
                      key={key}
                      sortDirection={isActive ? sortConfig.direction : false}
                    >
                      <TableSortLabel
                        active={isActive}
                        direction={direction}
                        onClick={() => handleSort(key)}
                      >
                        {label}
                      </TableSortLabel>
                    </TableCell>
                  );
                })}
                <TableCell>Действия</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sortedApplications.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7}>Заявок пока нет</TableCell>
                </TableRow>
              ) : (
                sortedApplications.map((application) => (
                  <TableRow key={application.id}>
                    <TableCell>{application.id}</TableCell>
                    <TableCell>{application.type}</TableCell>
                    <TableCell>{application.comment}</TableCell>
                    <TableCell>{application.status}</TableCell>
                    <TableCell>{application.dueDate}</TableCell>
                    <TableCell>{application.linkedDispatcher}</TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1}>
                        <Button size="small" variant="outlined" onClick={() => openEditDialog(application)}>
                          Изменить
                        </Button>
                        <Button
                          size="small"
                          color="error"
                          variant="outlined"
                          onClick={() => handleDeleteRequest(application.id)}
                        >
                          Удалить
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <ApplicationFormDialog
        open={isDialogOpen}
        onClose={closeDialog}
        onSubmit={handleSubmit}
        initialData={editingApplication}
      />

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
    </Stack>
  );
}
