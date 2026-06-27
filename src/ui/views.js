import { APP_CONFIG } from '../config/app.config.js';
import { ROUTES } from '../core/router.js';
import { getDashboardData } from '../services/dashboard.service.js';
import { getEmptyStatisticsData, getStatisticsData } from '../services/statistics.service.js';
import { isStandaloneDisplayMode } from '../services/pwa.service.js';
import { formatCurrency, toCurrencyInputValue } from '../utils/currency.js';
import { formatMonthLabel, getTodayInputValue } from '../utils/date.js';
import { sortTransactions, filterTransactionsByMonth } from '../domain/finance.js';
import {
  renderBottomNav,
  renderCard,
  renderChipGroup,
  renderInsightCard,
  renderEmptyState,
  renderHorizontalBars,
  renderMonthSelector,
  renderRecurrenceItem,
  renderSectionHeader,
  renderToast,
  renderTransactionItem,
} from './components.js';

export function renderShell(rootElement, state) {
  rootElement.innerHTML = `
    <div class="app-shell">
      <a class="skip-link" href="#main-content">Pular para o conteúdo</a>

      <header class="app-header">
        <div>
          <p class="app-header__eyebrow">${APP_CONFIG.name}</p>
          <h1 class="app-header__title">Seu mês financeiro</h1>
        </div>
      </header>

      <main class="app-main" id="main-content" tabindex="-1">
        ${renderOfflineBanner()}
        ${renderDatabaseBanner(state)}
        ${renderCurrentViewSafely(state)}
      </main>

      ${renderBottomNav(state)}
      ${renderToast(state.ui.toast)}
    </div>
  `;
}

function renderOfflineBanner() {
  if (navigator.onLine) return '';

  return renderCard({
    eyebrow: 'Offline',
    title: 'Você está sem conexão',
    content: '<p class="card__description">O app continua funcionando com os dados locais deste dispositivo.</p>',
  });
}

function renderDatabaseBanner(state) {
  if (state.dbStatus === 'ready') return '';

  if (state.dbStatus === 'loading') {
    return renderCard({
      eyebrow: 'IndexedDB',
      title: 'Inicializando banco local...',
      content: '<p class="card__description">Preparando contas, categorias e configurações.</p>',
    });
  }

  if (state.dbStatus === 'error') {
    return renderCard({
      eyebrow: 'IndexedDB',
      title: 'Erro ao inicializar banco local',
      content: '<p class="card__description">Confira se o navegador permite armazenamento local.</p>',
    });
  }

  return '';
}


function renderCurrentViewSafely(state) {
  try {
    return renderCurrentView(state);
  } catch (error) {
    console.error('Falha ao renderizar tela.', error);

    return renderCard({
      eyebrow: 'Erro de tela',
      title: 'Não foi possível abrir esta aba',
      content: `
        <p class="card__description">
          A tela solicitada encontrou um erro de renderização. Tente recarregar o app.
        </p>
      `,
    });
  }
}

function renderCurrentView(state) {
  switch (state.currentRoute) {
    case ROUTES.QUICK_EXPENSE:
      return renderQuickExpenseView(state);
    case ROUTES.DASHBOARD:
      return renderDashboardView(state);
    case ROUTES.TRANSACTIONS:
      return renderTransactionsView(state);
    case ROUTES.ADD_TRANSACTION:
      return renderAddTransactionView(state);
    case ROUTES.STATISTICS:
      return renderStatisticsView(state);
    case ROUTES.RECURRENCES:
      return renderRecurrencesView(state);
    case ROUTES.SETTINGS:
      return renderSettingsView(state);
    default:
      return renderDashboardView(state);
  }
}


function renderQuickExpenseView(state) {
  const expenseCategories = state.data.categories.filter((category) => category.type === 'expense' && category.isActive);
  const selectedCategoryId = state.ui.quickExpense.selectedCategoryId || expenseCategories[0]?.id;
  const selectedAccountId = state.ui.quickExpense.selectedAccountId || state.data.accounts[0]?.id;

  return `
    <section class="view quick-expense-view">
      ${renderSectionHeader({
        eyebrow: 'Lançamento rápido',
        title: 'Registrar gasto',
        description: 'Abra, informe o valor e salve. O restante já vem pré-configurado.',
      })}

      <form class="quick-expense-card" data-quick-expense-form>
        <label class="quick-amount-field">
          <span>Valor da despesa</span>
          <input name="amount" inputmode="decimal" placeholder="0,00" autocomplete="off" required autofocus />
        </label>

        <input type="hidden" name="date" value="${getTodayInputValue()}" />

        <div class="quick-section">
          <p class="quick-section__label">Categoria</p>
          ${renderChipGroup({
            name: 'categoryId',
            items: expenseCategories.slice(0, 8),
            selectedId: selectedCategoryId,
          })}
        </div>

        <div class="quick-section">
          <p class="quick-section__label">Conta</p>
          ${renderChipGroup({
            name: 'accountId',
            items: state.data.accounts,
            selectedId: selectedAccountId,
          })}
        </div>

        <label class="field">
          <span class="field__label">Descrição opcional</span>
          <input class="input" name="description" placeholder="Ex.: Café, almoço, mercado..." />
        </label>

        <button class="button button--primary button--full quick-save-button" type="submit">
          Salvar despesa
        </button>

        <a class="quick-income-link" href="${ROUTES.ADD_TRANSACTION}">Adicionar receita ou lançamento completo</a>
      </form>
    </section>
  `;
}


function renderDashboardView(state) {
  const dashboard = getDashboardData(state);

  return `
    <section class="view">
      ${renderSectionHeader({
        eyebrow: formatMonthLabel(state.currentMonth),
        title: 'Dashboard',
        description: 'Resumo financeiro mensal com dados salvos neste dispositivo.',
      })}

      ${renderMonthSelector(state.currentMonth)}

      ${renderCard({
        eyebrow: 'Saldo total',
        title: formatCurrency(dashboard.totalBalance),
        content: '<p class="card__description">Saldo consolidado das contas Itaú e Vale-Refeição.</p>',
        variant: 'hero',
      })}

      <div class="grid">
        ${dashboard.accountsWithBalance.map((account) => renderCard({
          eyebrow: 'Conta',
          title: account.name,
          content: `<p class="card__description">${formatCurrency(account.balance)}</p>`,
        })).join('')}
      </div>

      ${renderCard({
        eyebrow: 'Resumo mensal',
        title: 'Receitas, despesas e resultado',
        content: `
          <div class="summary-grid summary-grid--three">
            <div>
              <p class="summary-grid__label">Receitas</p>
              <strong class="summary-grid__income">${formatCurrency(dashboard.monthlySummary.incomeTotal)}</strong>
            </div>
            <div>
              <p class="summary-grid__label">Despesas</p>
              <strong class="summary-grid__expense">${formatCurrency(dashboard.monthlySummary.expenseTotal)}</strong>
            </div>
            <div>
              <p class="summary-grid__label">Resultado</p>
              <strong>${formatCurrency(dashboard.monthlySummary.netResult)}</strong>
            </div>
          </div>
        `,
      })}

      ${renderCard({
        eyebrow: 'Últimos lançamentos',
        title: 'Movimentações recentes',
        content: dashboard.latestTransactions.length
          ? `<div class="transaction-list">${dashboard.latestTransactions.map((transaction) => renderTransactionItem(transaction, state)).join('')}</div>`
          : renderEmptyState({
              title: 'Nenhum lançamento neste mês.',
              description: 'Adicione receitas ou despesas para acompanhar seu mês.',
              actionLabel: 'Adicionar lançamento',
              actionHref: ROUTES.ADD_TRANSACTION,
            }),
      })}
    </section>
  `;
}

function renderTransactionsView(state) {
  const monthlyTransactions = sortTransactions(
    filterTransactionsByMonth(state.data.transactions, state.currentMonth),
  );

  return `
    <section class="view">
      ${renderSectionHeader({
        title: 'Transações',
        description: 'Consulte, edite e exclua seus lançamentos financeiros.',
      })}

      ${renderMonthSelector(state.currentMonth)}

      <div class="transaction-list">
        ${monthlyTransactions.length
          ? monthlyTransactions.map((transaction) => renderTransactionItem(transaction, state)).join('')
          : renderEmptyState({
              title: 'Nenhuma transação cadastrada.',
              description: 'Adicione uma receita ou despesa para começar.',
              actionLabel: 'Adicionar lançamento',
              actionHref: ROUTES.ADD_TRANSACTION,
            })}
      </div>
    </section>
  `;
}

function renderAddTransactionView(state) {
  const editingTransaction = state.ui.editingTransactionId
    ? state.data.transactions.find((transaction) => transaction.id === state.ui.editingTransactionId)
    : null;

  const type = editingTransaction?.type ?? 'expense';
  const expenseCategories = state.data.categories.filter((category) => category.type === 'expense' && category.isActive);
  const incomeCategories = state.data.categories.filter((category) => category.type === 'income' && category.isActive);

  return `
    <section class="view">
      ${renderSectionHeader({
        title: editingTransaction ? 'Editar lançamento' : 'Adicionar lançamento',
        description: editingTransaction ? 'Atualize os dados do lançamento.' : 'Registre uma receita ou despesa.',
      })}

      <form class="form" data-transaction-form>
        <label class="field">
          <span class="field__label">Tipo</span>
          <select class="input" name="type" data-transaction-type>
            <option value="expense" ${type === 'expense' ? 'selected' : ''}>Despesa</option>
            <option value="income" ${type === 'income' ? 'selected' : ''}>Receita</option>
          </select>
        </label>

        <label class="field">
          <span class="field__label">Valor</span>
          <input class="input" name="amount" inputmode="decimal" placeholder="Ex.: 45,90" value="${toCurrencyInputValue(editingTransaction?.amount)}" required />
        </label>

        <label class="field">
          <span class="field__label">Descrição</span>
          <input class="input" name="description" placeholder="Ex.: Almoço" value="${editingTransaction?.description ?? ''}" required />
        </label>

        <label class="field">
          <span class="field__label">Conta</span>
          <select class="input" name="accountId" required>
            ${state.data.accounts.map((account) => `<option value="${account.id}" ${editingTransaction?.accountId === account.id ? 'selected' : ''}>${account.name}</option>`).join('')}
          </select>
        </label>

        <label class="field">
          <span class="field__label">Categoria de despesa</span>
          <select class="input" name="expenseCategoryId" data-expense-categories>
            ${expenseCategories.map((category) => `<option value="${category.id}" ${editingTransaction?.categoryId === category.id ? 'selected' : ''}>${category.name}</option>`).join('')}
          </select>
        </label>

        <label class="field">
          <span class="field__label">Categoria de receita</span>
          <select class="input" name="incomeCategoryId" data-income-categories>
            ${incomeCategories.map((category) => `<option value="${category.id}" ${editingTransaction?.categoryId === category.id ? 'selected' : ''}>${category.name}</option>`).join('')}
          </select>
        </label>

        <label class="field">
          <span class="field__label">Data</span>
          <input class="input" type="date" name="date" value="${editingTransaction?.date ?? getTodayInputValue()}" required />
        </label>

        <label class="field">
          <span class="field__label">Status</span>
          <select class="input" name="status">
            <option value="confirmed" ${editingTransaction?.status === 'confirmed' ? 'selected' : ''}>Confirmada</option>
            <option value="pending" ${editingTransaction?.status === 'pending' ? 'selected' : ''}>Pendente</option>
            <option value="canceled" ${editingTransaction?.status === 'canceled' ? 'selected' : ''}>Cancelada</option>
          </select>
        </label>

        <label class="field">
          <span class="field__label">Observações</span>
          <textarea class="input input--textarea" name="notes">${editingTransaction?.notes ?? ''}</textarea>
        </label>

        <div class="form__actions">
          <a class="button button--secondary" href="${ROUTES.TRANSACTIONS}" data-cancel-edit>Cancelar</a>
          <button class="button button--primary" type="submit">${editingTransaction ? 'Salvar alterações' : 'Salvar lançamento'}</button>
        </div>
      </form>
    </section>
  `;
}

function renderRecurrencesView(state) {
  const expenseCategories = state.data.categories.filter((category) => category.type === 'expense' && category.isActive);
  const incomeCategories = state.data.categories.filter((category) => category.type === 'income' && category.isActive);

  return `
    <section class="view">
      ${renderSectionHeader({
        title: 'Recorrências',
        description: 'Automatize receitas e despesas mensais.',
      })}

      <form class="form" data-recurrence-form>
        <label class="field">
          <span class="field__label">Tipo</span>
          <select class="input" name="type" data-recurrence-type>
            <option value="expense">Despesa</option>
            <option value="income">Receita</option>
          </select>
        </label>

        <label class="field">
          <span class="field__label">Valor</span>
          <input class="input" name="amount" inputmode="decimal" placeholder="Ex.: 89,90" required />
        </label>

        <label class="field">
          <span class="field__label">Descrição</span>
          <input class="input" name="description" placeholder="Ex.: Internet" required />
        </label>

        <label class="field">
          <span class="field__label">Conta</span>
          <select class="input" name="accountId" required>
            ${state.data.accounts.map((account) => `<option value="${account.id}">${account.name}</option>`).join('')}
          </select>
        </label>

        <label class="field">
          <span class="field__label">Categoria de despesa</span>
          <select class="input" name="expenseCategoryId" data-recurrence-expense-categories>
            ${expenseCategories.map((category) => `<option value="${category.id}">${category.name}</option>`).join('')}
          </select>
        </label>

        <label class="field">
          <span class="field__label">Categoria de receita</span>
          <select class="input" name="incomeCategoryId" data-recurrence-income-categories>
            ${incomeCategories.map((category) => `<option value="${category.id}">${category.name}</option>`).join('')}
          </select>
        </label>

        <label class="field">
          <span class="field__label">Dia do mês</span>
          <input class="input" type="number" name="dayOfMonth" min="1" max="28" value="1" required />
        </label>

        <label class="field">
          <span class="field__label">Data inicial</span>
          <input class="input" type="date" name="startDate" value="${getTodayInputValue()}" required />
        </label>

        <label class="field">
          <span class="field__label">Data final</span>
          <input class="input" type="date" name="endDate" />
        </label>

        <div class="form__actions">
          <button class="button button--secondary" type="button" data-generate-recurrences>Gerar mês atual</button>
          <button class="button button--primary" type="submit">Criar recorrência</button>
        </div>
      </form>

      <div class="recurrence-list">
        ${state.data.recurrences.length
          ? state.data.recurrences.map((recurrence) => renderRecurrenceItem(recurrence, state)).join('')
          : renderEmptyState({
              title: 'Nenhuma recorrência criada.',
              description: 'Crie despesas ou receitas fixas para automatizar seu mês.',
            })}
      </div>
    </section>
  `;
}

function renderStatisticsView(state) {
  let statistics;

  try {
    statistics = getStatisticsData(state);
  } catch (error) {
    console.error('Falha ao renderizar análises.', error);
    statistics = getEmptyStatisticsData(state.currentMonth);
  }

  const insights = statistics.advancedInsights ?? getEmptyStatisticsData(state.currentMonth).advancedInsights;

  return `
    <section class="view" data-view="statistics">
      ${renderSectionHeader({
        eyebrow: formatMonthLabel(state.currentMonth),
        title: 'Análises',
        description: 'Indicadores práticos para entender seus gastos do mês.',
      })}

      ${renderMonthSelector(state.currentMonth)}

      <div class="insight-grid">
        ${renderInsightCard({
          label: 'Média diária',
          value: formatCurrency(insights.averageDailyExpense),
          description: 'Gasto médio por dia neste mês.',
        })}
        ${renderInsightCard({
          label: 'Pode gastar por dia',
          value: formatCurrency(insights.safeDailyBudget),
          description: 'Estimativa com base nas receitas e despesas do mês.',
        })}
        ${renderInsightCard({
          label: 'Projeção de fechamento',
          value: formatCurrency(insights.projectedExpense),
          description: 'Estimativa de despesas até o fim do mês.',
        })}
        ${renderInsightCard({
          label: 'Variação vs. mês anterior',
          value: formatCurrency(insights.expenseDelta),
          description: insights.expenseDelta >= 0 ? 'Você está gastando mais.' : 'Você está gastando menos.',
        })}
      </div>

      <div class="grid">
        ${renderCard({
          eyebrow: 'Maior categoria',
          title: insights.topCategory ? insights.topCategory.categoryName : 'Sem dados',
          content: `<p class="card__description">${insights.topCategory ? formatCurrency(insights.topCategory.total) : 'Nenhuma despesa no mês.'}</p>`,
        })}
        ${renderCard({
          eyebrow: 'Maior despesa',
          title: insights.largestExpense ? insights.largestExpense.description : 'Sem dados',
          content: `<p class="card__description">${insights.largestExpense ? formatCurrency(insights.largestExpense.amount) : 'Nenhuma despesa registrada.'}</p>`,
        })}
      </div>

      <div class="grid">
        ${renderCard({
          eyebrow: 'Receitas',
          title: formatCurrency(statistics.monthlySummary.incomeTotal),
          content: '<p class="card__description">Total de entradas no mês.</p>',
        })}
        ${renderCard({
          eyebrow: 'Despesas',
          title: formatCurrency(statistics.monthlySummary.expenseTotal),
          content: '<p class="card__description">Total de saídas no mês.</p>',
        })}
      </div>

      ${renderCard({
        eyebrow: 'Categorias',
        title: 'Gastos por categoria',
        content: renderHorizontalBars(
          statistics.expensesByCategory.map((item) => ({
            label: item.categoryName,
            value: item.total,
          })),
          'Nenhuma despesa no mês.',
        ),
      })}

      ${renderCard({
        eyebrow: 'Contas',
        title: 'Movimentação por conta',
        content: renderHorizontalBars(
          statistics.movementByAccount.map((item) => ({
            label: item.accountName,
            value: item.total,
          })),
          'Sem movimentações por conta.',
        ),
      })}

      ${renderCard({
        eyebrow: 'Histórico',
        title: 'Resultado dos últimos meses',
        content: renderEvolutionChart(statistics.monthlyEvolution),
      })}
    </section>
  `;
}



function renderEvolutionChart(items = []) {
  if (!items.length) {
    return renderEmptyState({
      title: 'Sem histórico mensal.',
      description: 'Registre lançamentos em diferentes meses para visualizar evolução.',
    });
  }

  const max = Math.max(...items.map((item) => Math.abs(Number(item.netResult) || 0)), 1);

  return `
    <div class="evolution-chart">
      ${items.map((item) => {
        const result = Number(item.netResult) || 0;
        const height = Math.max(10, Math.round((Math.abs(result) / max) * 100));
        const tone = result >= 0 ? 'income' : 'expense';

        return `
          <div class="evolution-chart__item">
            <div
              class="evolution-chart__bar evolution-chart__bar--${tone}"
              style="height: ${height}px"
              title="${formatCurrency(result)}"
            ></div>
            <span>${String(item.monthKey || '').slice(5) || '--'}</span>
          </div>
        `;
      }).join('')}
    </div>
  `;
}


function renderSettingsView(state) {
  const metadata = state.data.metadata?.[0];

  return `
    <section class="view">
      ${renderSectionHeader({
        title: 'Ajustes',
        description: 'Backup, importação, PWA e informações locais.',
      })}

      ${renderCard({
        eyebrow: 'Versão',
        title: state.appVersion,
        content: '<p class="card__description">Release 2.1.5 Beta — correção definitiva da aba Análises.</p>',
      })}

      ${renderCard({
        eyebrow: 'PWA',
        title: 'Instalação e modo offline',
        content: `
          <p class="card__description">
            Modo instalado: ${isStandaloneDisplayMode() ? 'Sim' : 'Não'}<br />
            Service Worker: ${'serviceWorker' in navigator ? 'Suportado' : 'Não suportado'}<br />
            Status de rede: ${navigator.onLine ? 'Online' : 'Offline'}
          </p>
        `,
      })}

      ${renderCard({
        eyebrow: 'Categorias',
        title: 'Adicionar categoria',
        content: `
          <p class="card__description">Crie categorias personalizadas para receitas ou despesas.</p>
          <form class="form category-form" data-category-form>
            <label class="field">
              <span class="field__label">Nome</span>
              <input class="input" name="name" placeholder="Ex.: Pet, Academia, Delivery" required />
            </label>

            <label class="field">
              <span class="field__label">Tipo</span>
              <select class="input" name="type" required>
                <option value="expense">Despesa</option>
                <option value="income">Receita</option>
              </select>
            </label>

            <label class="field">
              <span class="field__label">Cor</span>
              <input class="input input--color" type="color" name="color" value="#6b7280" />
            </label>

            <button class="button button--primary" type="submit">Criar categoria</button>
          </form>
        `,
      })}

      ${renderCard({
        eyebrow: 'Categorias existentes',
        title: `${state.data.categories.length} categorias`,
        content: `
          <div class="category-list">
            ${state.data.categories.map((category) => `
              <span class="category-pill">
                <span class="category-pill__dot" style="background:${category.color || '#6b7280'}"></span>
                ${category.name} • ${category.type === 'expense' ? 'Despesa' : 'Receita'}
              </span>
            `).join('')}
          </div>
        `,
      })}

      ${renderCard({
        eyebrow: 'Backup',
        title: 'Exportar dados',
        content: `
          <p class="card__description">Gere um arquivo JSON com todos os dados deste dispositivo.</p>
          <div class="settings-actions">
            <button class="button button--primary" type="button" data-export-backup>Exportar backup</button>
          </div>
          <p class="card__description">Último backup: ${metadata?.lastBackupAt ? new Date(metadata.lastBackupAt).toLocaleString('pt-BR') : 'Nunca'}</p>
        `,
      })}

      ${renderCard({
        eyebrow: 'Importação',
        title: 'Restaurar backup',
        content: `
          <p class="card__description">A importação substitui todos os dados atuais.</p>
          <div class="settings-actions">
            <input class="input" type="file" accept="application/json,.json" data-import-backup-file />
            <button class="button button--secondary" type="button" data-import-backup>Importar backup</button>
          </div>
          <p class="card__description">Última importação: ${metadata?.lastImportAt ? new Date(metadata.lastImportAt).toLocaleString('pt-BR') : 'Nunca'}</p>
        `,
      })}

      ${renderCard({
        eyebrow: 'Banco local',
        title: state.dbStatus === 'ready' ? 'IndexedDB ativo' : 'IndexedDB indisponível',
        content: `
          <p class="card__description">
            Contas: ${state.data.accounts.length}<br />
            Categorias: ${state.data.categories.length}<br />
            Transações: ${state.data.transactions.length}<br />
            Recorrências: ${state.data.recurrences.length}<br />
            Seed: ${metadata?.seededAt ? new Date(metadata.seededAt).toLocaleString('pt-BR') : 'Não encontrado'}
          </p>
        `,
      })}
    </section>
  `;
}
