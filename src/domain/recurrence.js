import { createId } from '../utils/id.js';
import {
  isNonEmptyString,
  isPositiveNumber,
  isValidIsoDate,
} from '../utils/validation.js';
import { roundMoney } from '../utils/currency.js';
import { createTransaction } from './transaction.js';

export function createRecurrence(input) {
  const now = new Date().toISOString();

  return {
    id: input.id ?? createId('rec'),
    type: input.type,
    accountId: input.accountId,
    categoryId: input.categoryId,
    amount: roundMoney(input.amount),
    description: String(input.description ?? '').trim(),
    frequency: 'monthly',
    dayOfMonth: Number(input.dayOfMonth),
    startDate: input.startDate,
    endDate: input.endDate ?? null,
    isActive: input.isActive ?? true,
    lastGeneratedMonthKey: input.lastGeneratedMonthKey ?? null,
    createdAt: input.createdAt ?? now,
    updatedAt: input.updatedAt ?? now,
  };
}

export function validateRecurrence(recurrence, { accounts = [], categories = [] } = {}) {
  const errors = [];

  if (!['income', 'expense'].includes(recurrence.type)) {
    errors.push('Tipo de recorrência inválido.');
  }

  if (!isNonEmptyString(recurrence.accountId)) {
    errors.push('Selecione uma conta.');
  }

  if (!isNonEmptyString(recurrence.categoryId)) {
    errors.push('Selecione uma categoria.');
  }

  if (!isPositiveNumber(recurrence.amount)) {
    errors.push('Informe um valor maior que zero.');
  }

  if (!isNonEmptyString(recurrence.description)) {
    errors.push('Informe uma descrição.');
  }

  if (!Number.isInteger(Number(recurrence.dayOfMonth))) {
    errors.push('Dia do mês inválido.');
  }

  if (Number(recurrence.dayOfMonth) < 1 || Number(recurrence.dayOfMonth) > 28) {
    errors.push('Use um dia entre 1 e 28 para evitar problemas em meses curtos.');
  }

  if (!isValidIsoDate(recurrence.startDate)) {
    errors.push('Data inicial inválida.');
  }

  if (recurrence.endDate && !isValidIsoDate(recurrence.endDate)) {
    errors.push('Data final inválida.');
  }

  const account = accounts.find((item) => item.id === recurrence.accountId);
  const category = categories.find((item) => item.id === recurrence.categoryId);

  if (!account) {
    errors.push('Conta vinculada não existe.');
  }

  if (!category) {
    errors.push('Categoria vinculada não existe.');
  }

  if (category && category.type !== recurrence.type) {
    errors.push('Categoria incompatível com o tipo da recorrência.');
  }

  return errors;
}

export function assertValidRecurrence(recurrence, context) {
  const errors = validateRecurrence(recurrence, context);

  if (errors.length > 0) {
    throw new Error(errors.join(' '));
  }

  return recurrence;
}

export function shouldGenerateRecurrence(recurrence, monthKey, transactions = []) {
  if (!recurrence.isActive) return false;

  const startMonth = recurrence.startDate.slice(0, 7);
  if (monthKey < startMonth) return false;

  if (recurrence.endDate) {
    const endMonth = recurrence.endDate.slice(0, 7);
    if (monthKey > endMonth) return false;
  }

  return !transactions.some(
    (transaction) =>
      transaction.recurrenceId === recurrence.id &&
      transaction.recurrenceMonthKey === monthKey,
  );
}

export function createTransactionFromRecurrence(recurrence, monthKey) {
  return createTransaction({
    type: recurrence.type,
    accountId: recurrence.accountId,
    categoryId: recurrence.categoryId,
    amount: recurrence.amount,
    description: recurrence.description,
    date: `${monthKey}-${String(recurrence.dayOfMonth).padStart(2, '0')}`,
    monthKey,
    status: 'confirmed',
    notes: '',
    isRecurring: true,
    recurrenceId: recurrence.id,
    recurrenceMonthKey: monthKey,
  });
}
