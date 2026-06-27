import { getById, put } from '../db/indexed-db.adapter.js';

const STORE = 'settings';
const SETTINGS_ID = 'app_settings';

export function getSettings() {
  return getById(STORE, SETTINGS_ID);
}

export function saveSettings(settings) {
  return put(STORE, {
    ...settings,
    id: SETTINGS_ID,
    updatedAt: new Date().toISOString(),
  });
}
