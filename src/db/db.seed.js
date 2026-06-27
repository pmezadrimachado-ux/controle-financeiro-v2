export function createSeedData() {
  const now = new Date().toISOString();

  return {
    accounts: [
      {
        id: 'account_itau',
        name: 'Itaú',
        type: 'bank',
        initialBalance: 0,
        color: '#ff7a00',
        icon: 'bank',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'account_vr',
        name: 'Vale-Refeição',
        type: 'benefit',
        initialBalance: 0,
        color: '#00a86b',
        icon: 'utensils',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
    ],
    categories: [
      category('cat_exp_food', 'Alimentação', 'expense', '#f97316', 'utensils', 10, now),
      category('cat_exp_market', 'Mercado', 'expense', '#22c55e', 'shopping-cart', 20, now),
      category('cat_exp_transport', 'Transporte', 'expense', '#3b82f6', 'car', 30, now),
      category('cat_exp_subscriptions', 'Assinaturas', 'expense', '#8b5cf6', 'repeat', 40, now),
      category('cat_exp_leisure', 'Lazer', 'expense', '#ec4899', 'sparkles', 50, now),
      category('cat_exp_housing', 'Moradia', 'expense', '#64748b', 'home', 60, now),
      category('cat_exp_health', 'Saúde', 'expense', '#ef4444', 'heart-pulse', 70, now),
      category('cat_exp_other', 'Outros', 'expense', '#6b7280', 'circle', 999, now),

      category('cat_inc_salary', 'Salário', 'income', '#16a34a', 'wallet', 10, now),
      category('cat_inc_freelance', 'Freelance', 'income', '#2563eb', 'briefcase', 20, now),
      category('cat_inc_refund', 'Reembolso', 'income', '#0ea5e9', 'receipt', 30, now),
      category('cat_inc_benefits', 'Benefícios', 'income', '#00a86b', 'gift', 40, now),
      category('cat_inc_other', 'Outros', 'income', '#6b7280', 'circle', 999, now),
    ],
    settings: [
      {
        id: 'app_settings',
        locale: 'pt-BR',
        currency: 'BRL',
        theme: 'system',
        defaultAccountId: 'account_itau',
        firstDayOfMonth: 1,
        showCanceledTransactions: false,
        createdAt: now,
        updatedAt: now,
      },
    ],
    metadata: [
      {
        id: 'app_metadata',
        schemaVersion: 1,
        seededAt: now,
        lastOpenedAt: now,
        lastBackupAt: null,
        lastImportAt: null,
      },
    ],
  };
}

function category(id, name, type, color, icon, sortOrder, now) {
  return {
    id,
    name,
    type,
    color,
    icon,
    sortOrder,
    isSystem: true,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };
}
