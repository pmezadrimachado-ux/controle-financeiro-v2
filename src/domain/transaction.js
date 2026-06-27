import { createId } from '../utils/id.js';
import { getMonthKeyFromDate } from '../utils/date.js';
import { roundMoney } from '../utils/currency.js';
import {
  isNonEmptyString,
  isPositiveNumber,
  isValidIsoDate,
  isValidMonthKey,
} from '../utils/validation.js';

export const TRANSACTION_TYPES = ['income', 'expense'];
export const TRANSACTION_STATUSES = ['confirmed', 'pending', 'canceled'];

export function createTransaction(input) {
  const now = new Date().toISOString();
  const date = input.date;

  return {
    id: input.id ?? createId('txn'),
    type: input.type,
    accountId: input.accountId,
    categoryId: input.categoryId,
    amount: roundMoney(input.amount),
    description: String(input.description ?? '').trim(),
    date,
    monthKey: input.monthKey ?? getMonthKeyFromDate(date),
    status: input.status ?? 'confirmed',
    notes: input.notes ?? '',
    isRecurring: Boolean(input.isRecurring),
    recurrenceId: input.recurrenceId ?? null,
    recurrenceMonthKey: input.recurrenceMonthKey ?? null,
    createdAt: input.createdAt ?? now,
    updatedAt: input.updatedAt ?? now,
  };
}

export function validateTransaction(transaction, { accounts = [], categories = [] } = {}) {
  const errors = [];

  if (!TRANSACTION_TYPES.includes(transaction.type)) {
    errors.push('Tipo de transação inválido.');
  }

  if (!isNonEmptyString(transaction.accountId)) {
    errors.push('Selecione uma conta.');
  }

  if (!isNonEmptyString(transaction.categoryId)) {
    errors.push('Selecione uma categoria.');
  }

  if (!isPositiveNumber(transaction.amount)) {
    errors.push('Informe um valor maior que zero.');
  }

  if (!isNonEmptyString(transaction.description)) {
    errors.push('Informe uma descrição.');
  }

  if (!isValidIsoDate(transaction.date)) {
    errors.push('Informe uma data válida.');
  }

  if (!isValidMonthKey(transaction.monthKey)) {
    errors.push('Mês financeiro inválido.');
  }

  if (!TRANSACTION_STATUSES.includes(transaction.status)) {
    errors.push('Status inválido.');
  }

  const account = accounts.find((item) => item.id === transaction.accountId);
  const category = categories.find((item) => item.id === transaction.categoryId);

  if (!account) {
    errors.push('Conta vinculada não existe.');
  }

  if (!category) {
    errors.push('Categoria vinculada não existe.');
  }

  if (category && category.type !== transaction.type) {
    errors.push('Categoria incompatível com o tipo da transação.');
  }

  return errors;
}

export function assertValidTransaction(transaction, context) {
  const errors = validateTransaction(transaction, context);

  if (errors.length > 0) {
    throw new Error(errors.join(' '));
  }

  return transaction;
}

export function isEffectiveTransaction(transaction) {
  return transaction.status !== 'canceled';
}
