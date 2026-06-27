export function formatCurrency(value, locale = 'pt-BR', currency = 'BRL') {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(Number(value) || 0);
}

export function parseCurrencyInput(value) {
  if (typeof value !== 'string') return 0;

  const normalized = value
    .replace(/\s/g, '')
    .replace('R$', '')
    .replace(/\./g, '')
    .replace(',', '.');

  return Number(normalized);
}

export function toCurrencyInputValue(value) {
  if (!Number.isFinite(Number(value))) return '';

  return String(value).replace('.', ',');
}

export function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}
