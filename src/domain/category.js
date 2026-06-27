export function validateCategory(category) {
  const errors = [];

  if (!category?.id) errors.push('Categoria precisa ter ID.');
  if (!category?.name) errors.push('Categoria precisa ter nome.');
  if (!['income', 'expense'].includes(category?.type)) errors.push('Tipo de categoria inválido.');

  return errors;
}
