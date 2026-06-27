import {
  assertValidRecurrence,
  createRecurrence,
  createTransactionFromRecurrence,
  shouldGenerateRecurrence,
} from '../domain/recurrence.js';
import {
  deleteRecurrence as deleteRecurrenceRecord,
  findAllRecurrences,
  findRecurrenceById,
  saveRecurrence,
} from '../repositories/recurrence.repository.js';
import {
  findAllTransactions,
  saveTransaction,
} from '../repositories/transaction.repository.js';

export function listRecurrences() {
  return findAllRecurrences();
}

export async function addRecurrence(input, context) {
  const recurrence = createRecurrence(input);

  assertValidRecurrence(recurrence, context);

  await saveRecurrence(recurrence);

  return recurrence;
}

export async function toggleRecurrenceStatus(recurrenceId) {
  const recurrence = await findRecurrenceById(recurrenceId);

  if (!recurrence) {
    throw new Error('Recorrência não encontrada.');
  }

  const nextRecurrence = {
    ...recurrence,
    isActive: !recurrence.isActive,
    updatedAt: new Date().toISOString(),
  };

  await saveRecurrence(nextRecurrence);

  return nextRecurrence;
}

export function deleteRecurrence(recurrenceId) {
  return deleteRecurrenceRecord(recurrenceId);
}

export async function generateRecurrencesForMonth(monthKey) {
  const recurrences = await findAllRecurrences();
  const transactions = await findAllTransactions();

  const generated = [];

  for (const recurrence of recurrences) {
    if (!shouldGenerateRecurrence(recurrence, monthKey, transactions)) {
      continue;
    }

    const transaction = createTransactionFromRecurrence(recurrence, monthKey);
    generated.push(transaction);
    await saveTransaction(transaction);

    await saveRecurrence({
      ...recurrence,
      lastGeneratedMonthKey: monthKey,
      updatedAt: new Date().toISOString(),
    });
  }

  return generated;
}
