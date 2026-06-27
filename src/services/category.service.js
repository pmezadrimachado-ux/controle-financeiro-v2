import { createId } from '../utils/id.js';
import { isNonEmptyString } from '../utils/validation.js';
import { saveCategory } from '../repositories/category.repository.js';

export async function addCategory(input) {
  const category = {
    id: createId('cat'),
    name: String(input.name ?? '').trim(),
    type: input.type,
    color: input.color || '#6b7280',
    icon: 'circle',
    sortOrder: Number(input.sortOrder) || 500,
    isSystem: false,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const errors = validateCategoryInput(category);

  if (errors.length) {
    throw new Error(errors.join(' '));
  }

  await saveCategory(category);

  return category;
}

function validateCategoryInput(category) {
  const errors = [];

  if (!isNonEmptyString(category.name)) {
    errors.push('Informe o nome da categoria.');
  }

  if (!['income', 'expense'].includes(category.type)) {
    errors.push('Tipo de categoria inválido.');
  }

  return errors;
}
