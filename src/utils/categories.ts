import type { Category } from '../types';

interface CategoryMeta {
  label: string;
  color: string;
  bg: string;
}

export const CATEGORIES: Record<Category, CategoryMeta> = {
  housing: { label: 'Housing', color: '#b45309', bg: '#fef3c7' },
  utilities: { label: 'Utilities', color: '#0369a1', bg: '#e0f2fe' },
  food: { label: 'Food', color: '#9f1239', bg: '#fce7f3' },
  transport: { label: 'Transport', color: '#4338ca', bg: '#e0e7ff' },
  entertainment: { label: 'Entertainment', color: '#7c2d12', bg: '#fed7aa' },
  health: { label: 'Health', color: '#065f46', bg: '#d1fae5' },
  shopping: { label: 'Shopping', color: '#86198f', bg: '#fae8ff' },
  subscriptions: { label: 'Subscriptions', color: '#475569', bg: '#f1f5f9' },
  salary: { label: 'Salary', color: '#166534', bg: '#dcfce7' },
  freelance: { label: 'Freelance', color: '#1e40af', bg: '#dbeafe' },
  other: { label: 'Other', color: '#57534e', bg: '#f5f5f4' },
};

export const EXPENSE_CATEGORIES: Category[] = [
  'housing', 'utilities', 'food', 'transport',
  'entertainment', 'health', 'shopping', 'subscriptions', 'other',
];

export const INCOME_CATEGORIES: Category[] = [
  'salary', 'freelance', 'other',
];
