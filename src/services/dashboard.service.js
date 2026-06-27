import {
  calculateAccountBalance,
  calculateExpensesByCategory,
  calculateMonthlySummary,
  calculateTotalBalance,
  filterTransactionsByMonth,
  sortTransactions,
} from '../domain/finance.js';

export function getDashboardData(state) {
  const { accounts, categories, transactions } = state.data;
  const monthlyTransactions = filterTransactionsByMonth(transactions, state.currentMonth);

  return {
    totalBalance: calculateTotalBalance(accounts, transactions),
    accountsWithBalance: accounts.map((account) => ({
      ...account,
      balance: calculateAccountBalance(account, transactions),
    })),
    monthlySummary: calculateMonthlySummary(transactions, state.currentMonth),
    latestTransactions: sortTransactions(monthlyTransactions).slice(0, 5),
    expensesByCategory: calculateExpensesByCategory(monthlyTransactions, categories),
  };
}
