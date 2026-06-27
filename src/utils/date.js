export function getCurrentMonthKey(date = new Date()) {
  return date.toISOString().slice(0, 7);
}

export function getTodayInputValue() {
  return new Date().toISOString().slice(0, 10);
}

export function getMonthKeyFromDate(dateValue) {
  return String(dateValue || '').slice(0, 7);
}

export function formatMonthLabel(monthKey, locale = 'pt-BR') {
  const [year, month] = String(monthKey).split('-').map(Number);

  if (!year || !month) return monthKey;

  return new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month - 1, 1));
}
