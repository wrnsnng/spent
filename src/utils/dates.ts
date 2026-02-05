import type { Transaction, DayData } from '../types';

export function formatDate(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function parseDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function getMonthName(month: number): string {
  return new Date(2024, month).toLocaleString('default', { month: 'long' });
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function getFirstDayOfWeek(year: number, month: number): number {
  // 0 = Sunday, adjust to Monday-start
  const day = new Date(year, month, 1).getDay();
  return day === 0 ? 6 : day - 1;
}

function isRecurringOnDate(tx: Transaction, targetDate: string): boolean {
  if (tx.recurrence === 'none') return tx.date === targetDate;

  const txDate = parseDate(tx.date);
  const target = parseDate(targetDate);

  if (target < txDate) return false;
  if (tx.recurrenceEndDate && target > parseDate(tx.recurrenceEndDate)) return false;

  const diffTime = target.getTime() - txDate.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  switch (tx.recurrence) {
    case 'weekly':
      return diffDays % 7 === 0;
    case 'biweekly':
      return diffDays % 14 === 0;
    case 'monthly':
      return txDate.getDate() === target.getDate();
    case 'yearly':
      return txDate.getDate() === target.getDate() && txDate.getMonth() === target.getMonth();
    default:
      return false;
  }
}

export function getTransactionsForDate(
  transactions: Transaction[],
  date: string
): Transaction[] {
  return transactions.filter(tx => isRecurringOnDate(tx, date));
}

export function buildMonthData(
  year: number,
  month: number,
  transactions: Transaction[],
  startingBalance: number
): DayData[] {
  const today = new Date();
  const todayStr = formatDate(today.getFullYear(), today.getMonth(), today.getDate());

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfWeek(year, month);

  // We need previous month days for leading cells
  const prevMonth = month === 0 ? 11 : month - 1;
  const prevYear = month === 0 ? year - 1 : year;
  const daysInPrevMonth = getDaysInMonth(prevYear, prevMonth);

  const days: DayData[] = [];

  // Calculate running balance from the very start of time up to the first of this month
  // For simplicity, we'll compute balance from start of month
  let runningBalance = startingBalance;

  // We need to account for all transactions before this month
  const monthStart = formatDate(year, month, 1);

  // Build a simple range: go back up to 2 years for recurring calcs
  const startDate = new Date(year - 2, 0, 1);
  const endDate = parseDate(monthStart);

  for (let d = new Date(startDate); d < endDate; d.setDate(d.getDate() + 1)) {
    const dateStr = formatDate(d.getFullYear(), d.getMonth(), d.getDate());
    const dayTxs = getTransactionsForDate(transactions, dateStr);
    for (const tx of dayTxs) {
      runningBalance += tx.type === 'income' ? tx.amount : -tx.amount;
    }
  }

  // Leading days from previous month
  for (let i = firstDay - 1; i >= 0; i--) {
    const day = daysInPrevMonth - i;
    const dateStr = formatDate(prevYear, prevMonth, day);
    days.push({
      date: dateStr,
      dayOfMonth: day,
      isCurrentMonth: false,
      isToday: dateStr === todayStr,
      transactions: [],
      balance: 0,
      netChange: 0,
    });
  }

  // Actual month days
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = formatDate(year, month, day);
    const dayTxs = getTransactionsForDate(transactions, dateStr);
    const netChange = dayTxs.reduce((sum, tx) =>
      sum + (tx.type === 'income' ? tx.amount : -tx.amount), 0);
    runningBalance += netChange;

    days.push({
      date: dateStr,
      dayOfMonth: day,
      isCurrentMonth: true,
      isToday: dateStr === todayStr,
      transactions: dayTxs,
      balance: runningBalance,
      netChange,
    });
  }

  // Trailing days
  const totalCells = Math.ceil(days.length / 7) * 7;
  const nextMonth = month === 11 ? 0 : month + 1;
  const nextYear = month === 11 ? year + 1 : year;
  for (let day = 1; days.length < totalCells; day++) {
    const dateStr = formatDate(nextYear, nextMonth, day);
    days.push({
      date: dateStr,
      dayOfMonth: day,
      isCurrentMonth: false,
      isToday: dateStr === todayStr,
      transactions: [],
      balance: 0,
      netChange: 0,
    });
  }

  return days;
}
