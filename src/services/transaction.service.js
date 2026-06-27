import { createTransaction, assertValidTransaction } from '../domain/transaction.js';
import {
  deleteTransaction as deleteTransactionRecord,
  findAllTransactions,
  findTransactionById,
  findTransactionsByMonth,
  saveTransaction,
} from '../repositories/transaction.repository.js';

export function listTransactions() {
  return findAllTransactions();
}

export function listTransactionsByMonth(monthKey) {
  return findTransactionsByMonth(monthKey);
}

export async function addTransaction(input, context) {
  const transaction = createTransaction(input);

  assertValidTransaction(transaction, context);

  await saveTransaction(transaction);

  return transaction;
}

export async function updateTransaction(transactionId, input, context) {
  const currentTransaction = await findTransactionById(transactionId);

  if (!currentTransaction) {
    throw new Error('Transação não encontrada.');
  }

  const nextTransaction = createTransaction({
    ...currentTransaction,
    ...input,
    id: currentTransaction.id,
    createdAt: currentTransaction.createdAt,
    updatedAt: new Date().toISOString(),
  });

  assertValidTransaction(nextTransaction, context);

  await saveTransaction(nextTransaction);

  return nextTransaction;
}

export function deleteTransaction(transactionId) {
  return deleteTransactionRecord(transactionId);
}
