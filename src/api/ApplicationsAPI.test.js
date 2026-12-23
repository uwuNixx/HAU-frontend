import { jest, describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import ApplicationsAPI from './ApplicationsAPI';

const initialApplications = ApplicationsAPI.applications.map((item) => ({ ...item }));

describe('ApplicationsAPI', () => {
  beforeEach(() => {
    ApplicationsAPI.applications = initialApplications.map((item) => ({ ...item }));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('returns all applications', () => {
    expect(ApplicationsAPI.all()).toHaveLength(initialApplications.length);
    expect(ApplicationsAPI.all()).toEqual(initialApplications);
  });

  it('finds an application by id', () => {
    expect(ApplicationsAPI.get(1)).toMatchObject({ id: 1, type: 'Сантехника' });
    expect(ApplicationsAPI.get(999)).toBeUndefined();
  });

  it('adds an application and assigns the next id', () => {
    const created = ApplicationsAPI.add({
      type: 'Электрика',
      comment: 'Новая заявка',
      status: 'Не рассмотрено',
      dueDate: '01.01.2027',
      linkedDispatcher: '-',
    });

    expect(created.id).toBe(7);
    expect(ApplicationsAPI.get(7)).toEqual(created);
    expect(ApplicationsAPI.all()).toHaveLength(7);
  });

  it('keeps the provided id when adding an application', () => {
    const created = ApplicationsAPI.add({ id: 42, type: 'Сантехника' });

    expect(created.id).toBe(42);
    expect(ApplicationsAPI.get(42)).toEqual({ id: 42, type: 'Сантехника' });
  });

  it('updates an existing application', () => {
    const updated = ApplicationsAPI.update({
      id: 1,
      comment: 'Новый комментарий',
      status: 'Выполнено',
    });

    expect(updated).toMatchObject({
      id: 1,
      type: 'Сантехника',
      comment: 'Новый комментарий',
      status: 'Выполнено',
    });
    expect(ApplicationsAPI.get(1)).toEqual(updated);
  });

  it('throws when updating a missing application', () => {
    expect(() => ApplicationsAPI.update({ id: 999, comment: 'Нет такой' })).toThrow(
      'Application not found'
    );
  });

  it('deletes an application', () => {
    expect(ApplicationsAPI.delete(1)).toBe(true);
    expect(ApplicationsAPI.get(1)).toBeUndefined();
    expect(ApplicationsAPI.all()).toHaveLength(initialApplications.length - 1);
  });

  it('returns a copy after a delay in fetchAll', async () => {
    jest.useFakeTimers();

    const request = ApplicationsAPI.fetchAll();
    await jest.advanceTimersByTimeAsync(700);
    const result = await request;

    expect(result).toEqual(initialApplications);
    expect(result).not.toBe(ApplicationsAPI.applications);
  });

  it('does not resolve fetchAll before the delay passes', async () => {
    jest.useFakeTimers();

    let resolved = false;
    const request = ApplicationsAPI.fetchAll().then(() => {
      resolved = true;
    });

    await jest.advanceTimersByTimeAsync(699);
    expect(resolved).toBe(false);

    await jest.advanceTimersByTimeAsync(1);
    await request;
    expect(resolved).toBe(true);
  });
});
