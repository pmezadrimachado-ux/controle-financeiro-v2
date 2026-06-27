import { getAll, getById, put } from '../db/indexed-db.adapter.js';

const STORE = 'accounts';

export function findAllAccounts() {
  return getAll(STORE);
}

export function findAccountById(accountId) {
  return getById(STORE, accountId);
}

export function saveAccount(account) {
  return put(STORE, {
    ...account,
    updatedAt: new Date().toISOString(),
  });
}
