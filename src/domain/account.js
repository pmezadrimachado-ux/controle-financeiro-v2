export function validateAccount(account) {
  const errors = [];

  if (!account?.id) errors.push('Conta precisa ter ID.');
  if (!account?.name) errors.push('Conta precisa ter nome.');
  if (!account?.type) errors.push('Conta precisa ter tipo.');
  if (!Number.isFinite(Number(account?.initialBalance))) errors.push('Saldo inicial inválido.');

  return errors;
}
