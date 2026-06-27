import { APP_CONFIG } from '../config/app.config.js';

export const ROUTES = {
  QUICK_EXPENSE: '#/quick-expense',
  DASHBOARD: '#/dashboard',
  TRANSACTIONS: '#/transactions',
  ADD_TRANSACTION: '#/add-transaction',
  STATISTICS: '#/statistics',
  RECURRENCES: '#/recurrences',
  SETTINGS: '#/settings',
};

export const ROUTE_LABELS = {
  [ROUTES.QUICK_EXPENSE]: 'Lançar',
  [ROUTES.DASHBOARD]: 'Dashboard',
  [ROUTES.TRANSACTIONS]: 'Transações',
  [ROUTES.STATISTICS]: 'Análises',
  [ROUTES.SETTINGS]: 'Ajustes',
};

export function getCurrentRoute() {
  const route = window.location.hash || APP_CONFIG.defaultRoute;

  return isKnownRoute(route) ? route : APP_CONFIG.defaultRoute;
}

export function isKnownRoute(route) {
  return Object.values(ROUTES).includes(route);
}

export function navigateTo(route) {
  window.location.hash = isKnownRoute(route) ? route : APP_CONFIG.defaultRoute;
}

export function initializeRouter(onRouteChange) {
  window.addEventListener('hashchange', () => {
    onRouteChange(getCurrentRoute());
  });

  window.addEventListener('popstate', () => {
    onRouteChange(getCurrentRoute());
  });
}
