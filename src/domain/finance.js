import { roundMoney } from '../utils/currency.js';
import { isEffectiveTransaction } from './transaction.js';

export function calculateAccountBalance(account, transactions = []) {
  const movementTotal = transactions
    .filter((transaction) => transaction.accountId === account.id)
    .filter(isEffectiveTransaction)
    .reduce((total, transaction) => {
      if (transaction.type === 'income') return total + Number(transaction.amount);
      if (transaction.type === 'expense') return total - Number(transaction.amount);
      return total;
    }, 0);

  return roundMoney((Number(account.initialBalance) || 0) + movementTotal);
}

export function calculateTotalBalance(accounts = [], transactions = []) {
  return roundMoney(
    accounts.reduce(
      (total, account) => total + calculateAccountBalance(account, transactions),
      0,
    ),
  );
}

export function filterTransactionsByMonth(transactions = [], monthKey) {
  return transactions.filter((transaction) => transaction.monthKey === monthKey);
}

export function sortTransactions(transactions = []) {
  return [...transactions].sort(
    (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
  );
}

export function calculateMonthlySummary(transactions = [], monthKey) {
  const monthlyTransactions = filterTransactionsByMonth(transactions, monthKey).filter(isEffectiveTransaction);

  const incomeTotal = monthlyTransactions
    .filter((transaction) => transaction.type === 'income')
    .reduce((total, transaction) => total + Number(transaction.amount), 0);

  const expenseTotal = monthlyTransactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce((total, transaction) => total + Number(transaction.amount), 0);

  return {
    monthKey,
    incomeTotal: roundMoney(incomeTotal),
    expenseTotal: roundMoney(expenseTotal),
    netResult: roundMoney(incomeTotal - expenseTotal),
    transactionCount: monthlyTransactions.length,
  };
}

export function calculateExpensesByCategory(transactions = [], categories = []) {
  const effectiveExpenses = transactions
    .filter(isEffectiveTransaction)
    .filter((transaction) => transaction.type === 'expense');

  return categories
    .filter((category) => category.type === 'expense')
    .map((category) => {
      const total = effectiveExpenses
        .filter((transaction) => transaction.categoryId === category.id)
        .reduce((sum, transaction) => sum + Number(transaction.amount), 0);

      return {
        categoryId: category.id,
        categoryName: category.name,
        total: roundMoney(total),
      };
    })
    .filter((item) => item.total > 0)
    .sort((a, b) => b.total - a.total);
}

export function calculateMovementByAccount(transactions = [], accounts = []) {
  const effectiveTransactions = transactions.filter(isEffectiveTransaction);

  return accounts
    .map((account) => {
      const total = effectiveTransactions
        .filter((transaction) => transaction.accountId === account.id)
        .reduce((sum, transaction) => sum + Number(transaction.amount), 0);

      return {
        accountId: account.id,
        accountName: account.name,
        total: roundMoney(total),
      };
    })
    .filter((item) => item.total > 0)
    .sort((a, b) => b.total - a.total);
}

export function calculateMonthlyEvolution(transactions = []) {
  const monthMap = new Map();

  transactions.filter(isEffectiveTransaction).forEach((transaction) => {
    if (!monthMap.has(transaction.monthKey)) {
      monthMap.set(transaction.monthKey, {
        monthKey: transaction.monthKey,
        incomeTotal: 0,
        expenseTotal: 0,
      });
    }

    const entry = monthMap.get(transaction.monthKey);

    if (transaction.type === 'income') entry.incomeTotal += Number(transaction.amount);
    if (transaction.type === 'expense') entry.expenseTotal += Number(transaction.amount);
  });

  return [...monthMap.values()]
    .sort((a, b) => a.monthKey.localeCompare(b.monthKey))
    .slice(-6)
    .map((entry) => ({
      ...entry,
      incomeTotal: roundMoney(entry.incomeTotal),
      expenseTotal: roundMoney(entry.expenseTotal),
      netResult: roundMoney(entry.incomeTotal - entry.expenseTotal),
    }));
}

export function calculateAdvancedInsights(transactions = [], categories = [], monthKey) {
  const monthlyTransactions = filterTransactionsByMonth(transactions, monthKey).filter(isEffectiveTransaction);
  const expenses = monthlyTransactions.filter((transaction) => transaction.type === 'expense');
  const expensesTotal = expenses.reduce((sum, transaction) => sum + Number(transaction.amount), 0);
  const incomeTotal = monthlyTransactions
    .filter((transaction) => transaction.type === 'income')
    .reduce((sum, transaction) => sum + Number(transaction.amount), 0);

  const now = new Date();
  const [year, month] = monthKey.split('-').map(Number);
  const isCurrentMonth = now.getFullYear() === year && now.getMonth() + 1 === month;
  const daysInMonth = new Date(year, month, 0).getDate();
  const elapsedDays = isCurrentMonth ? now.getDate() : daysInMonth;
  const remainingDays = Math.max(daysInMonth - elapsedDays, 0);

  const averageDailyExpense = elapsedDays > 0 ? expensesTotal / elapsedDays : 0;
  const projectedExpense = averageDailyExpense * daysInMonth;
  const availableByIncome = Math.max(incomeTotal - expensesTotal, 0);
  const safeDailyBudget = remainingDays > 0 ? availableByIncome / remainingDays : availableByIncome;

  const categoryRanking = calculateExpensesByCategory(monthlyTransactions, categories);
  const topCategory = categoryRanking[0] ?? null;
  const largestExpense = [...expenses].sort((a, b) => Number(b.amount) - Number(a.amount))[0] ?? null;

  const previousMonth = getPreviousMonthKey(monthKey);
  const previousSummary = calculateMonthlySummary(transactions, previousMonth);
  const currentSummary = calculateMonthlySummary(transactions, monthKey);
  const expenseDelta = roundMoney(currentSummary.expenseTotal - previousSummary.expenseTotal);

  return {
    averageDailyExpense: roundMoney(averageDailyExpense),
    projectedExpense: roundMoney(projectedExpense),
    safeDailyBudget: roundMoney(safeDailyBudget),
    topCategory,
    largestExpense,
    previousMonth,
    previousExpenseTotal: previousSummary.expenseTotal,
    expenseDelta,
  };
}

function getPreviousMonthKey(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  const date = new Date(year, month - 2, 1);
  return date.toISOString().slice(0, 7);
}
