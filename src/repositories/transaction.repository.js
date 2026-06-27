import {
  getAll,
  getById,
  getByIndex,
  put,
  remove,
} from '../db/indexed-db.adapter.js';

const STORE = 'transactions';

export function findAllTransactions() {
  return getAll(STORE);
}

export function findTransactionById(transactionId) {
  return getById(STORE, transactionId);
}

export async function findTransactionsByMonth(monthKey) {
  const transactions = await getByIndex(STORE, 'by_monthKey', monthKey);

  return sortTransactions(transactions);
}

export function saveTransaction(transaction) {
  return put(STORE, {
    ...transaction,
    updatedAt: new Date().toISOString(),
  });
}

export function deleteTransaction(transactionId) {
  return remove(STORE, transactionId);
}

function sortTransactions(transactions = []) {
  return [...transactions].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
}
