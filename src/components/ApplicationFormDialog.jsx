import { useEffect, useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';

const EMPTY_FORM = {
  type: 'Сантехника',
  comment: '',
  status: 'Не рассмотрено',
  dueDate: '',
  linkedDispatcher: '-',
};

function toInputDate(displayDate) {
  if (!displayDate || displayDate === '-') return '';
  const parts = displayDate.split('.');
  if (parts.length !== 3) return '';
  const [day, month, year] = parts;
  return `${year}-${month}-${day}`;
}

function toDisplayDate(isoDate) {
  if (!isoDate) return '-';
  const [year, month, day] = isoDate.split('-');
  if (!year || !month || !day) return isoDate;
  return `${day}.${month}.${year}`;
}

function validate(form) {
  const errors = {};

  if (!form.type) {
    errors.type = 'Выберите тип заявки';
  }

  if (!form.comment.trim()) {
    errors.comment = 'Комментарий обязателен';
  } else if (form.comment.trim().length < 3) {
    errors.comment = 'Комментарий должен быть не короче 3 символов';
  }

  if (!form.dueDate) {
    errors.dueDate = 'Укажите срок';
  }

  if (!form.status) {
    errors.status = 'Выберите статус';
  }

  if (!form.linkedDispatcher.trim()) {
    errors.linkedDispatcher = 'Укажите диспетчера или "-"';
  }

  return errors;
}

export default function ApplicationFormDialog({ open, onClose, onSubmit, initialData }) {
  const isEdit = Boolean(initialData);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      setForm(
        initialData
          ? {
              type: initialData.type || '',
              comment: initialData.comment || '',
              status: initialData.status || 'Не рассмотрено',
              dueDate: toInputDate(initialData.dueDate),
              linkedDispatcher: initialData.linkedDispatcher || '-',
            }
          : EMPTY_FORM
      );
      setErrors({});
    }
  }, [open, initialData]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    onSubmit({
      ...(initialData || {}),
      type: form.type,
      comment: form.comment.trim(),
      status: isEdit ? form.status : 'Не рассмотрено',
      dueDate: toDisplayDate(form.dueDate),
      linkedDispatcher: isEdit ? form.linkedDispatcher.trim() : '-',
    });

    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{isEdit ? 'Редактировать заявку' : 'Новая заявка'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            select
            label="Тип заявки"
            name="type"
            value={form.type}
            onChange={handleChange}
            error={Boolean(errors.type)}
            helperText={errors.type || ' '}
            fullWidth
          >
            <MenuItem value="Сантехника">Сантехника</MenuItem>
            <MenuItem value="Электрика">Электрика</MenuItem>
            <MenuItem value="Обслуживание лифтов">Обслуживание лифтов</MenuItem>
          </TextField>

          <TextField
            label="Комментарий"
            name="comment"
            value={form.comment}
            onChange={handleChange}
            error={Boolean(errors.comment)}
            helperText={errors.comment || ' '}
            fullWidth
          />

          {isEdit && (
            <TextField
              select
              label="Статус"
              name="status"
              value={form.status}
              onChange={handleChange}
              error={Boolean(errors.status)}
              helperText={errors.status || ' '}
              fullWidth
            >
              <MenuItem value="Не рассмотрено">Не рассмотрено</MenuItem>
              <MenuItem value="Рассмотрено">Рассмотрено</MenuItem>
              <MenuItem value="Выполнено">Выполнено</MenuItem>
            </TextField>
          )}

          <TextField
            label="Срок"
            name="dueDate"
            type="date"
            value={form.dueDate}
            onChange={handleChange}
            error={Boolean(errors.dueDate)}
            helperText={errors.dueDate || ' '}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />

          {isEdit && (
            <TextField
              label="Диспетчер"
              name="linkedDispatcher"
              value={form.linkedDispatcher}
              onChange={handleChange}
              error={Boolean(errors.linkedDispatcher)}
              helperText={errors.linkedDispatcher || ' '}
              fullWidth
            />
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Отмена</Button>
        <Button onClick={handleSubmit} variant="contained">
          {isEdit ? 'Сохранить' : 'Добавить'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
