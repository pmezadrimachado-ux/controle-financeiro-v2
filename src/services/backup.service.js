import { APP_CONFIG } from '../config/app.config.js';
import { exportDatabaseSnapshot, put } from '../db/indexed-db.adapter.js';
import { downloadTextFile } from '../utils/file.js';

export async function exportBackup() {
  const snapshot = await exportDatabaseSnapshot();
  const exportedAt = new Date().toISOString();

  const backup = {
    backupVersion: 1,
    appName: APP_CONFIG.name,
    appVersion: APP_CONFIG.version,
    exportedAt,
    database: {
      name: 'controleFinanceiroDB',
      schemaVersion: 1,
    },
    data: snapshot,
  };

  downloadTextFile({
    filename: `controle-financeiro-v2-backup-${exportedAt.slice(0, 10)}.json`,
    content: JSON.stringify(backup, null, 2),
    mimeType: 'application/json',
  });

  const metadata = snapshot.metadata?.[0];

  if (metadata) {
    await put('metadata', {
      ...metadata,
      lastBackupAt: exportedAt,
    });
  }

  return backup;
}

export function validateBackupObject(backup) {
  const errors = [];

  if (!backup || typeof backup !== 'object') {
    return ['Backup inválido.'];
  }

  if (backup.backupVersion !== 1) {
    errors.push('Versão do backup incompatível.');
  }

  if (!backup.data || typeof backup.data !== 'object') {
    errors.push('Dados do backup ausentes.');
  }

  const requiredStores = [
    'accounts',
    'categories',
    'transactions',
    'recurrences',
    'settings',
    'metadata',
  ];

  requiredStores.forEach((storeName) => {
    if (!Array.isArray(backup.data?.[storeName])) {
      errors.push(`Store ausente ou inválida: ${storeName}.`);
    }
  });

  return errors;
}
