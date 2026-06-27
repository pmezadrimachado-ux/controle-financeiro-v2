import {
  calculateAdvancedInsights,
  calculateExpensesByCategory,
  calculateMovementByAccount,
  calculateMonthlyEvolution,
  calculateMonthlySummary,
  filterTransactionsByMonth,
} from '../domain/finance.js';

export function getStatisticsData(state) {
  const transactions = state.data.transactions ?? [];
  const categories = state.data.categories ?? [];
  const accounts = state.data.accounts ?? [];
  const monthKey = state.currentMonth;

  const monthlyTransactions = filterTransactionsByMonth(transactions, monthKey);

  return {
    monthlySummary: calculateMonthlySummary(transactions, monthKey),
    expensesByCategory: calculateExpensesByCategory(monthlyTransactions, categories),
    movementByAccount: calculateMovementByAccount(monthlyTransactions, accounts),
    monthlyEvolution: calculateMonthlyEvolution(transactions),
    advancedInsights: calculateAdvancedInsights(transactions, categories, monthKey),
  };
}

export function getEmptyStatisticsData(monthKey) {
  return {
    monthlySummary: {
      monthKey,
      incomeTotal: 0,
      expenseTotal: 0,
      netResult: 0,
      transactionCount: 0,
    },
    expensesByCategory: [],
    movementByAccount: [],
    monthlyEvolution: [],
    advancedInsights: {
      averageDailyExpense: 0,
      projectedExpense: 0,
      safeDailyBudget: 0,
      topCategory: null,
      largestExpense: null,
      previousMonth: '',
      previousExpenseTotal: 0,
      expenseDelta: 0,
    },
  };
}
