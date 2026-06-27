import { getAll, getById, getByIndex, put } from '../db/indexed-db.adapter.js';

const STORE = 'categories';

export async function findAllCategories() {
  const categories = await getAll(STORE);

  return sortCategories(categories);
}

export function findCategoryById(categoryId) {
  return getById(STORE, categoryId);
}

export async function findCategoriesByType(type) {
  const categories = await getByIndex(STORE, 'by_type', type);

  return sortCategories(categories);
}

export function saveCategory(category) {
  return put(STORE, {
    ...category,
    updatedAt: new Date().toISOString(),
  });
}

function sortCategories(categories = []) {
  return [...categories].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
}
