export type EntryKind = 'income' | 'expense';

export type CategoryId =
  | 'salary'
  | 'shop_sales'
  | 'rent'
  | 'bills'
  | 'market'
  | 'installment'
  | 'health_edu'
  | 'other';

export interface BudgetEntry {
  id: string;
  kind: EntryKind;
  category: CategoryId;
  title: string;
  amount: number;
  installmentText?: string; // e.g. "3/12"
}

export interface CategorySlice {
  category: CategoryId;
  total: number;
  pct: number;
  color: string;
}

export interface BudgetSummary {
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  savingsRatePct: number;
  expenseSlices: CategorySlice[];
}

export const CATEGORY_COLORS: Record<CategoryId, string> = {
  salary: '#10b981',
  shop_sales: '#34d399',
  rent: '#f43f5e',
  bills: '#f59e0b',
  market: '#38bdf8',
  installment: '#a78bfa',
  health_edu: '#fb923c',
  other: '#94a3b8',
};

export function summarizeBudget(entries: BudgetEntry[]): BudgetSummary {
  let totalIncome = 0;
  let totalExpense = 0;
  const byCat = new Map<CategoryId, number>();

  for (const e of entries) {
    const amt = Math.max(0, Number(e.amount) || 0);
    if (e.kind === 'income') {
      totalIncome += amt;
    } else {
      totalExpense += amt;
      byCat.set(e.category, (byCat.get(e.category) ?? 0) + amt);
    }
  }

  const netBalance = totalIncome - totalExpense;
  const savingsRatePct =
    totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : 0;

  const expenseSlices: CategorySlice[] = [...byCat.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([category, total]) => ({
      category,
      total,
      pct: totalExpense > 0 ? Math.round((total / totalExpense) * 100) : 0,
      color: CATEGORY_COLORS[category],
    }));

  return { totalIncome, totalExpense, netBalance, savingsRatePct, expenseSlices };
}

export function formatTry(value: number, lang: 'tr' | 'en' = 'tr'): string {
  const num = new Intl.NumberFormat(lang === 'tr' ? 'tr-TR' : 'en-US', {
    maximumFractionDigits: 0,
  }).format(Math.round(value));
  return lang === 'tr' ? `${num} ₺` : `₺${num}`;
}
