import {
  getAll,
  getById,
  getByIndex,
  put,
  remove,
} from '../db/indexed-db.adapter.js';

const STORE = 'recurrences';

export function findAllRecurrences() {
  return getAll(STORE);
}

export function findRecurrenceById(recurrenceId) {
  return getById(STORE, recurrenceId);
}

export function findActiveRecurrences() {
  return getByIndex(STORE, 'by_isActive', true);
}

export function saveRecurrence(recurrence) {
  return put(STORE, {
    ...recurrence,
    updatedAt: new Date().toISOString(),
  });
}

export function deleteRecurrence(recurrenceId) {
  return remove(STORE, recurrenceId);
}
