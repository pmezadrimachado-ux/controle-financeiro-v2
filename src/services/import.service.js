import { clearStore, putMany } from '../db/indexed-db.adapter.js';
import { readTextFile } from '../utils/file.js';
import { validateBackupObject } from './backup.service.js';

const IMPORT_STORES = [
  'accounts',
  'categories',
  'transactions',
  'recurrences',
  'settings',
  'metadata',
];

export async function readBackupFromFile(file) {
  const text = await readTextFile(file);

  try {
    return JSON.parse(text);
  } catch {
    throw new Error('Arquivo JSON inválido.');
  }
}

export async function importBackupObject(backup) {
  const errors = validateBackupObject(backup);

  if (errors.length > 0) {
    throw new Error(errors.join(' '));
  }

  for (const storeName of IMPORT_STORES) {
    await clearStore(storeName);
    await putMany(storeName, backup.data[storeName]);
  }

  const metadata = backup.data.metadata?.[0];

  if (metadata) {
    await putMany('metadata', [
      {
        ...metadata,
        lastImportAt: new Date().toISOString(),
      },
    ]);
  }

  return backup.data;
}
