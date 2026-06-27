import { DB_CONFIG } from '../config/db.config.js';

export const DB_SCHEMA = {
  name: DB_CONFIG.name,
  version: DB_CONFIG.version,
  stores: {
    accounts: {
      keyPath: 'id',
      indexes: [
        { name: 'by_isActive', keyPath: 'isActive', options: { unique: false } },
        { name: 'by_type', keyPath: 'type', options: { unique: false } },
      ],
    },
    categories: {
      keyPath: 'id',
      indexes: [
        { name: 'by_type', keyPath: 'type', options: { unique: false } },
        { name: 'by_isActive', keyPath: 'isActive', options: { unique: false } },
      ],
    },
    transactions: {
      keyPath: 'id',
      indexes: [
        { name: 'by_monthKey', keyPath: 'monthKey', options: { unique: false } },
        { name: 'by_accountId', keyPath: 'accountId', options: { unique: false } },
        { name: 'by_categoryId', keyPath: 'categoryId', options: { unique: false } },
        { name: 'by_type', keyPath: 'type', options: { unique: false } },
        { name: 'by_status', keyPath: 'status', options: { unique: false } },
        { name: 'by_date', keyPath: 'date', options: { unique: false } },
      ],
    },
    recurrences: {
      keyPath: 'id',
      indexes: [
        { name: 'by_isActive', keyPath: 'isActive', options: { unique: false } },
        { name: 'by_accountId', keyPath: 'accountId', options: { unique: false } },
        { name: 'by_categoryId', keyPath: 'categoryId', options: { unique: false } },
      ],
    },
    settings: {
      keyPath: 'id',
      indexes: [],
    },
    metadata: {
      keyPath: 'id',
      indexes: [],
    },
  },
};

export const STORE_NAMES = Object.keys(DB_SCHEMA.stores);
