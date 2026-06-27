import { ROUTES, ROUTE_LABELS } from '../core/router.js';
import { formatCurrency } from '../utils/currency.js';

export function renderBottomNav(state) {
  const navItems = [
    ROUTES.QUICK_EXPENSE,
    ROUTES.DASHBOARD,
    ROUTES.TRANSACTIONS,
    ROUTES.STATISTICS,
    ROUTES.SETTINGS,
  ];

  return `
    <nav class="bottom-nav" aria-label="Navegação principal">
      ${navItems.map((route) => {
        const isActive = state.currentRoute === route;
        const isPrimary = route === ROUTES.QUICK_EXPENSE;

        return `
          <a
            class="bottom-nav__item ${isActive ? 'bottom-nav__item--active' : ''} ${isPrimary ? 'bottom-nav__item--primary' : ''}"
            href="${route}"
            data-nav-route="${route}"
            aria-current="${isActive ? 'page' : 'false'}"
          >
            <span>${ROUTE_LABELS[route]}</span>
          </a>
        `;
      }).join('')}
    </nav>
  `;
}

export function renderSectionHeader({ eyebrow = '', title, description = '' }) {
  return `
    <header class="section-header">
      ${eyebrow ? `<p class="section-header__eyebrow">${eyebrow}</p>` : ''}
      <h2 class="section-header__title">${title}</h2>
      ${description ? `<p class="section-header__description">${description}</p>` : ''}
    </header>
  `;
}

export function renderCard({ eyebrow = '', title = '', content = '', variant = '' }) {
  return `
    <article class="card ${variant ? `card--${variant}` : ''}">
      ${eyebrow ? `<p class="card__eyebrow">${eyebrow}</p>` : ''}
      ${title ? `<h3 class="card__title">${title}</h3>` : ''}
      ${content}
    </article>
  `;
}

export function renderInsightCard({ label, value, description = '' }) {
  return `
    <article class="insight-card">
      <p class="insight-card__label">${label}</p>
      <strong class="insight-card__value">${value}</strong>
      ${description ? `<p class="insight-card__description">${description}</p>` : ''}
    </article>
  `;
}

export function renderEmptyState({ title, description, actionLabel = '', actionHref = '' }) {
  return `
    <div class="empty-state">
      <strong>${title}</strong>
      <p>${description}</p>
      ${actionLabel && actionHref ? `<div class="empty-state__action"><a class="button button--secondary button--sm" href="${actionHref}">${actionLabel}</a></div>` : ''}
    </div>
  `;
}

export function renderMonthSelector(currentMonth) {
  return `
    <form class="month-selector" data-month-selector>
      <label class="field field--inline">
        <span class="field__label">Mês</span>
        <input class="input input--month" type="month" name="month" value="${currentMonth}" />
      </label>
    </form>
  `;
}

export function renderChipGroup({ name, items, selectedId, labelKey = 'name', valueKey = 'id', datasetName }) {
  return `
    <div class="chip-group" role="radiogroup">
      ${items.map((item) => {
        const value = item[valueKey];
        const selected = value === selectedId;

        return `
          <label class="chip ${selected ? 'chip--selected' : ''}">
            <input
              type="radio"
              name="${name}"
              value="${value}"
              ${selected ? 'checked' : ''}
              ${datasetName ? `data-${datasetName}="${value}"` : ''}
            />
            <span>${item[labelKey]}</span>
          </label>
        `;
      }).join('')}
    </div>
  `;
}

export function renderTransactionItem(transaction, state) {
  const account = state.data.accounts.find((item) => item.id === transaction.accountId);
  const category = state.data.categories.find((item) => item.id === transaction.categoryId);
  const sign = transaction.type === 'income' ? '+' : '-';

  return `
    <article class="transaction-item">
      <div>
        <strong class="transaction-item__title">${transaction.description}</strong>
        <p class="transaction-item__meta">
          ${category?.name ?? 'Categoria removida'} • ${account?.name ?? 'Conta removida'} • ${transaction.date}
        </p>
        <div class="transaction-item__badges">
          ${transaction.status !== 'confirmed' ? `<span class="transaction-item__status">${transaction.status}</span>` : ''}
          ${transaction.isRecurring ? '<span class="transaction-item__status">recorrente</span>' : ''}
        </div>
      </div>

      <div class="transaction-item__side">
        <strong class="transaction-item__amount transaction-item__amount--${transaction.type}">
          ${sign} ${formatCurrency(transaction.amount)}
        </strong>

        <div class="transaction-item__actions">
          <button class="transaction-item__edit" type="button" data-edit-transaction="${transaction.id}">Editar</button>
          <button class="transaction-item__delete" type="button" data-delete-transaction="${transaction.id}">Excluir</button>
        </div>
      </div>
    </article>
  `;
}

export function renderRecurrenceItem(recurrence, state) {
  const account = state.data.accounts.find((item) => item.id === recurrence.accountId);
  const category = state.data.categories.find((item) => item.id === recurrence.categoryId);
  const sign = recurrence.type === 'income' ? '+' : '-';

  return `
    <article class="recurrence-item">
      <div>
        <strong class="recurrence-item__title">${recurrence.description}</strong>
        <p class="recurrence-item__meta">
          ${category?.name ?? 'Categoria removida'} • ${account?.name ?? 'Conta removida'} • dia ${recurrence.dayOfMonth}
        </p>
        <span class="recurrence-item__status ${recurrence.isActive ? 'recurrence-item__status--active' : ''}">
          ${recurrence.isActive ? 'ativa' : 'inativa'}
        </span>
      </div>

      <div class="recurrence-item__side">
        <strong class="recurrence-item__amount recurrence-item__amount--${recurrence.type}">
          ${sign} ${formatCurrency(recurrence.amount)}
        </strong>

        <div class="transaction-item__actions">
          <button class="transaction-item__edit" type="button" data-toggle-recurrence="${recurrence.id}">
            ${recurrence.isActive ? 'Desativar' : 'Ativar'}
          </button>
          <button class="transaction-item__delete" type="button" data-delete-recurrence="${recurrence.id}">
            Excluir
          </button>
        </div>
      </div>
    </article>
  `;
}

export function renderHorizontalBars(items = [], emptyMessage = 'Sem dados para exibir.') {
  if (!items.length) {
    return renderEmptyState({
      title: emptyMessage,
      description: 'Adicione lançamentos para visualizar esta informação.',
    });
  }

  const max = Math.max(...items.map((item) => Number(item.value)), 1);

  return `
    <div class="chart-list">
      ${items.map((item) => {
        const width = Math.max(6, Math.round((Number(item.value) / max) * 100));

        return `
          <div class="chart-list__item">
            <div class="chart-list__row">
              <strong>${item.label}</strong>
              <span>${formatCurrency(item.value)}</span>
            </div>
            <div class="chart-list__bar" aria-hidden="true">
              <span style="width: ${width}%"></span>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

export function renderToast(toast) {
  if (!toast) return '';

  return `
    <div class="toast toast--${toast.type}" role="status" aria-live="polite">
      <span>${toast.message}</span>
      <button class="toast__close" type="button" data-dismiss-toast aria-label="Fechar aviso">×</button>
    </div>
  `;
}
