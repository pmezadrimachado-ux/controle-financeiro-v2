import { APP_CONFIG } from './config/app.config.js';
import {
  createInitialState,
  setDatabaseStatus,
  setEditingTransaction,
  clearEditingTransaction,
  setRoute,
  setToast,
} from './core/state.js';
import { getCurrentRoute, initializeRouter, navigateTo, ROUTES } from './core/router.js';
import { initializeDatabase, exportDatabaseSnapshot } from './db/indexed-db.adapter.js';
import { addTransaction, deleteTransaction, updateTransaction } from './services/transaction.service.js';
import {
  addRecurrence,
  deleteRecurrence,
  generateRecurrencesForMonth,
  toggleRecurrenceStatus,
} from './services/recurrence.service.js';
import { exportBackup } from './services/backup.service.js';
import { addCategory } from './services/category.service.js';
import { importBackupObject, readBackupFromFile } from './services/import.service.js';
import { registerServiceWorker } from './services/pwa.service.js';
import { renderShell } from './ui/views.js';
import { getFormObject } from './utils/form.js';
import { parseCurrencyInput } from './utils/currency.js';

export function initializeApp() {
  const rootElement = document.querySelector(APP_CONFIG.rootSelector);

  if (!rootElement) {
    throw new Error(`Elemento raiz não encontrado: ${APP_CONFIG.rootSelector}`);
  }

  const state = createInitialState();

  const render = () => {
    renderShell(rootElement, state);
    bindEvents(rootElement, state, render);
  };

  registerServiceWorker();

  window.addEventListener('online', () => {
    showToast(state, render, { type: 'success', message: 'Conexão restabelecida.' });
  });

  window.addEventListener('offline', () => {
    showToast(state, render, { type: 'info', message: 'Você está offline. O app continua funcionando.' });
  });

  initializeRouter((route) => {
    setRoute(state, route);
    render();
  });

  window.addEventListener('popstate', () => {
    setRoute(state, getCurrentRoute());
    render();
  });

  bootstrapDatabase(state, render);

  if (!window.location.hash) {
    navigateTo(ROUTES.DASHBOARD);
  } else {
    setRoute(state, getCurrentRoute());
  }

  render();
}

async function bootstrapDatabase(state, render) {
  try {
    setDatabaseStatus(state, 'loading');
    render();

    await initializeDatabase();
    await refreshData(state);

    setDatabaseStatus(state, 'ready');
    render();
  } catch (error) {
    console.error(error);
    setDatabaseStatus(state, 'error');
    render();
  }
}

async function refreshData(state) {
  state.data = await exportDatabaseSnapshot();
}

function bindEvents(rootElement, state, render) {
  bindNavigationActions(rootElement, state, render);
  bindMonthSelector(rootElement, state, render);
  bindQuickExpenseForm(rootElement, state, render);
  bindTransactionForm(rootElement, state, render);
  bindTransactionActions(rootElement, state, render);
  bindRecurrenceForm(rootElement, state, render);
  bindRecurrenceActions(rootElement, state, render);
  bindBackupActions(rootElement, state, render);
  bindCategoryForm(rootElement, state, render);
  bindToast(rootElement, state, render);
}


function bindNavigationActions(rootElement, state, render) {
  rootElement.querySelectorAll('[data-nav-route]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();

      const route = link.dataset.navRoute;
      if (!route) return;

      setRoute(state, route);

      if (window.location.hash !== route) {
        window.history.pushState(null, '', route);
      }

      render();
    });
  });
}

function bindMonthSelector(rootElement, state, render) {
  rootElement.querySelectorAll('[data-month-selector]').forEach((form) => {
    const input = form.querySelector('[name="month"]');

    input?.addEventListener('change', () => {
      if (!input.value) return;
      state.currentMonth = input.value;
      render();
    });
  });
}


function bindQuickExpenseForm(rootElement, state, render) {
  const form = rootElement.querySelector('[data-quick-expense-form]');
  if (!form) return;

  form.addEventListener('change', () => {
    const data = getFormObject(form);

    if (data.categoryId) {
      state.ui.quickExpense.selectedCategoryId = data.categoryId;
      updateSelectedChipGroup(form, 'categoryId', data.categoryId);
    }

    if (data.accountId) {
      state.ui.quickExpense.selectedAccountId = data.accountId;
      updateSelectedChipGroup(form, 'accountId', data.accountId);
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const data = getFormObject(form);

    const payload = {
      type: 'expense',
      accountId: data.accountId,
      categoryId: data.categoryId,
      amount: parseCurrencyInput(data.amount),
      description: data.description?.trim() || getQuickExpenseDescription(state, data.categoryId),
      date: data.date,
      status: 'confirmed',
      notes: '',
    };

    try {
      await addTransaction(payload, {
        accounts: state.data.accounts,
        categories: state.data.categories,
      });

      await refreshData(state);
      state.ui.quickExpense.selectedCategoryId = data.categoryId;
      state.ui.quickExpense.selectedAccountId = data.accountId;
      showToast(state, render, { type: 'success', message: 'Despesa lançada.' });
    } catch (error) {
      console.error(error);
      showToast(state, render, { type: 'error', message: error.message || 'Não foi possível lançar despesa.' });
    }
  });
}

function getQuickExpenseDescription(state, categoryId) {
  const category = state.data.categories.find((item) => item.id === categoryId);
  return category?.name ?? 'Despesa';
}


function updateSelectedChipGroup(form, fieldName, selectedValue) {
  form.querySelectorAll(`input[name="${fieldName}"]`).forEach((input) => {
    input.closest('.chip')?.classList.toggle('chip--selected', input.value === selectedValue);
  });
}

function bindTransactionForm(rootElement, state, render) {
  const form = rootElement.querySelector('[data-transaction-form]');
  if (!form) return;

  const typeSelect = form.querySelector('[data-transaction-type]');
  const expenseField = form.querySelector('[data-expense-categories]')?.closest('.field');
  const incomeField = form.querySelector('[data-income-categories]')?.closest('.field');

  const syncCategoryVisibility = () => {
    const isIncome = typeSelect.value === 'income';

    if (expenseField) expenseField.hidden = isIncome;
    if (incomeField) incomeField.hidden = !isIncome;
  };

  syncCategoryVisibility();
  typeSelect.addEventListener('change', syncCategoryVisibility);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const data = getFormObject(form);
    const categoryId = data.type === 'income' ? data.incomeCategoryId : data.expenseCategoryId;

    const payload = {
      type: data.type,
      accountId: data.accountId,
      categoryId,
      amount: parseCurrencyInput(data.amount),
      description: data.description,
      date: data.date,
      status: data.status,
      notes: data.notes ?? '',
    };

    try {
      if (state.ui.editingTransactionId) {
        await updateTransaction(state.ui.editingTransactionId, payload, {
          accounts: state.data.accounts,
          categories: state.data.categories,
        });
        clearEditingTransaction(state);
        state.ui.pendingToast = { type: 'success', message: 'Lançamento atualizado.' };
      } else {
        await addTransaction(payload, {
          accounts: state.data.accounts,
          categories: state.data.categories,
        });
        state.ui.pendingToast = { type: 'success', message: 'Lançamento salvo.' };
      }

      await refreshData(state);
      navigateTo(ROUTES.TRANSACTIONS);
      showToast(state, render, state.ui.pendingToast);
      state.ui.pendingToast = null;
    } catch (error) {
      console.error(error);
      showToast(state, render, { type: 'error', message: error.message || 'Não foi possível salvar.' });
    }
  });

  form.querySelector('[data-cancel-edit]')?.addEventListener('click', () => {
    clearEditingTransaction(state);
  });
}

function bindTransactionActions(rootElement, state, render) {
  rootElement.querySelectorAll('[data-edit-transaction]').forEach((button) => {
    button.addEventListener('click', () => {
      setEditingTransaction(state, button.dataset.editTransaction);
      navigateTo(ROUTES.ADD_TRANSACTION);
      render();
    });
  });

  rootElement.querySelectorAll('[data-delete-transaction]').forEach((button) => {
    button.addEventListener('click', async () => {
      const transactionId = button.dataset.deleteTransaction;
      if (!transactionId) return;

      if (!window.confirm('Excluir este lançamento? Essa ação não pode ser desfeita.')) return;

      try {
        await deleteTransaction(transactionId);
        await refreshData(state);
        showToast(state, render, { type: 'success', message: 'Lançamento excluído.' });
      } catch (error) {
        console.error(error);
        showToast(state, render, { type: 'error', message: 'Não foi possível excluir.' });
      }
    });
  });
}

function bindRecurrenceForm(rootElement, state, render) {
  const form = rootElement.querySelector('[data-recurrence-form]');
  if (!form) return;

  const typeSelect = form.querySelector('[data-recurrence-type]');
  const expenseField = form.querySelector('[data-recurrence-expense-categories]')?.closest('.field');
  const incomeField = form.querySelector('[data-recurrence-income-categories]')?.closest('.field');

  const syncCategoryVisibility = () => {
    const isIncome = typeSelect.value === 'income';

    if (expenseField) expenseField.hidden = isIncome;
    if (incomeField) incomeField.hidden = !isIncome;
  };

  syncCategoryVisibility();
  typeSelect.addEventListener('change', syncCategoryVisibility);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const data = getFormObject(form);
    const categoryId = data.type === 'income' ? data.incomeCategoryId : data.expenseCategoryId;

    try {
      await addRecurrence(
        {
          type: data.type,
          accountId: data.accountId,
          categoryId,
          amount: parseCurrencyInput(data.amount),
          description: data.description,
          dayOfMonth: Number(data.dayOfMonth),
          startDate: data.startDate,
          endDate: data.endDate || null,
        },
        {
          accounts: state.data.accounts,
          categories: state.data.categories,
        },
      );

      await refreshData(state);
      showToast(state, render, { type: 'success', message: 'Recorrência criada.' });
    } catch (error) {
      console.error(error);
      showToast(state, render, { type: 'error', message: error.message || 'Não foi possível criar recorrência.' });
    }
  });

  form.querySelector('[data-generate-recurrences]')?.addEventListener('click', async () => {
    try {
      const generated = await generateRecurrencesForMonth(state.currentMonth);
      await refreshData(state);
      showToast(state, render, {
        type: 'success',
        message: generated.length
          ? `${generated.length} lançamento(s) gerado(s).`
          : 'Nenhuma recorrência pendente para este mês.',
      });
    } catch (error) {
      console.error(error);
      showToast(state, render, { type: 'error', message: 'Não foi possível gerar recorrências.' });
    }
  });
}

function bindRecurrenceActions(rootElement, state, render) {
  rootElement.querySelectorAll('[data-toggle-recurrence]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        await toggleRecurrenceStatus(button.dataset.toggleRecurrence);
        await refreshData(state);
        showToast(state, render, { type: 'success', message: 'Recorrência atualizada.' });
      } catch (error) {
        console.error(error);
        showToast(state, render, { type: 'error', message: 'Não foi possível atualizar recorrência.' });
      }
    });
  });

  rootElement.querySelectorAll('[data-delete-recurrence]').forEach((button) => {
    button.addEventListener('click', async () => {
      if (!window.confirm('Excluir esta recorrência? Lançamentos já gerados serão mantidos.')) return;

      try {
        await deleteRecurrence(button.dataset.deleteRecurrence);
        await refreshData(state);
        showToast(state, render, { type: 'success', message: 'Recorrência excluída.' });
      } catch (error) {
        console.error(error);
        showToast(state, render, { type: 'error', message: 'Não foi possível excluir recorrência.' });
      }
    });
  });
}

function bindBackupActions(rootElement, state, render) {
  rootElement.querySelector('[data-export-backup]')?.addEventListener('click', async () => {
    try {
      await exportBackup();
      await refreshData(state);
      showToast(state, render, { type: 'success', message: 'Backup exportado.' });
    } catch (error) {
      console.error(error);
      showToast(state, render, { type: 'error', message: 'Não foi possível exportar backup.' });
    }
  });

  rootElement.querySelector('[data-import-backup]')?.addEventListener('click', async () => {
    const file = rootElement.querySelector('[data-import-backup-file]')?.files?.[0];

    if (!window.confirm('Importar este backup substituirá todos os dados atuais. Deseja continuar?')) return;

    try {
      const backup = await readBackupFromFile(file);
      await importBackupObject(backup);
      await refreshData(state);
      showToast(state, render, { type: 'success', message: 'Backup importado.' });
    } catch (error) {
      console.error(error);
      showToast(state, render, { type: 'error', message: error.message || 'Não foi possível importar backup.' });
    }
  });
}


function bindCategoryForm(rootElement, state, render) {
  const form = rootElement.querySelector('[data-category-form]');
  if (!form) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const data = getFormObject(form);

    try {
      await addCategory({
        name: data.name,
        type: data.type,
        color: data.color,
      });

      form.reset();
      await refreshData(state);
      showToast(state, render, { type: 'success', message: 'Categoria criada.' });
    } catch (error) {
      console.error(error);
      showToast(state, render, { type: 'error', message: error.message || 'Não foi possível criar categoria.' });
    }
  });
}

function bindToast(rootElement, state, render) {
  rootElement.querySelector('[data-dismiss-toast]')?.addEventListener('click', () => {
    clearToastTimer(state);
    setToast(state, null);
    render();
  });
}

function showToast(state, render, toast) {
  clearToastTimer(state);
  setToast(state, toast);
  render();

  if (!toast || toast.type === 'error') {
    return;
  }

  state.ui.toastTimer = window.setTimeout(() => {
    setToast(state, null);
    state.ui.toastTimer = null;
    render();
  }, 2000);
}

function clearToastTimer(state) {
  if (state.ui.toastTimer) {
    window.clearTimeout(state.ui.toastTimer);
    state.ui.toastTimer = null;
  }
}
