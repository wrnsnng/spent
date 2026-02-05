export type TransactionType = 'income' | 'expense';

export type RecurrenceFrequency = 'none' | 'weekly' | 'biweekly' | 'monthly' | 'yearly';

export type Category =
  | 'housing'
  | 'utilities'
  | 'food'
  | 'transport'
  | 'entertainment'
  | 'health'
  | 'shopping'
  | 'subscriptions'
  | 'salary'
  | 'freelance'
  | 'other';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  label: string;
  category: Category;
  date: string; // YYYY-MM-DD
  recurrence: RecurrenceFrequency;
  recurrenceEndDate?: string; // YYYY-MM-DD
}

export interface AppState {
  startingBalance: number;
  transactions: Transaction[];
}

export interface DayData {
  date: string;
  dayOfMonth: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  transactions: Transaction[];
  balance: number;
  netChange: number;
}
