import assert from 'node:assert/strict';
import { formatTry, summarizeBudget, type BudgetEntry } from './budgetMath.ts';

const sample: BudgetEntry[] = [
  { id: '1', kind: 'income', category: 'salary', title: 'Maaş', amount: 65000 },
  { id: '2', kind: 'expense', category: 'rent', title: 'Kira', amount: 22000 },
  { id: '3', kind: 'expense', category: 'market', title: 'Market', amount: 13000 },
  { id: '4', kind: 'expense', category: 'installment', title: 'Beyaz Eşya', amount: 5000, installmentText: '4/12' },
];

const s = summarizeBudget(sample);
assert.equal(s.totalIncome, 65000);
assert.equal(s.totalExpense, 40000);
assert.equal(s.netBalance, 25000);
assert.equal(s.savingsRatePct, 38);
assert.equal(s.expenseSlices[0].category, 'rent');
assert.equal(s.expenseSlices[0].pct, 55);
assert.ok(formatTry(25000, 'tr').includes('25'));

console.log('ALL dervis-butce UNIT TESTS PASSED (5/5)');
