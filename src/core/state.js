import { APP_CONFIG } from '../config/app.config.js';
import { getCurrentMonthKey } from '../utils/date.js';

export function createInitialState() {
  return {
    appName: APP_CONFIG.name,
    appVersion: APP_CONFIG.version,
    currentRoute: window.location.hash || APP_CONFIG.defaultRoute,
    currentMonth: getCurrentMonthKey(),
    dbStatus: 'idle',
    data: {
      accounts: [],
      categories: [],
      transactions: [],
      recurrences: [],
      settings: [],
      metadata: [],
    },
    ui: {
      isLoading: false,
      toast: null,
      toastTimer: null,
      modal: null,
      editingTransactionId: null,
      quickExpense: {
        selectedCategoryId: 'cat_exp_food',
        selectedAccountId: 'account_itau',
      },
    },
  };
}

export function setRoute(state, route) {
  state.currentRoute = route;
  return state;
}

export function setToast(state, toast) {
  state.ui.toast = toast;
  return state;
}

export function setDatabaseStatus(state, status) {
  state.dbStatus = status;
  state.ui.isLoading = status === 'loading';
  return state;
}

export function setEditingTransaction(state, transactionId) {
  state.ui.editingTransactionId = transactionId;
  return state;
}

export function clearEditingTransaction(state) {
  state.ui.editingTransactionId = null;
  return state;
}

export function setQuickExpenseCategory(state, categoryId) {
  state.ui.quickExpense.selectedCategoryId = categoryId;
  return state;
}

export function setQuickExpenseAccount(state, accountId) {
  state.ui.quickExpense.selectedAccountId = accountId;
  return state;
}
