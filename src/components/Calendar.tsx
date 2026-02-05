import { useMemo } from 'react';
import type { Transaction, DayData } from '../types';
import { buildMonthData } from '../utils/dates';
import { formatCurrency, formatCompact } from '../utils/format';
import { CATEGORIES } from '../utils/categories';
import { Repeat, TrendingUp, TrendingDown } from 'lucide-react';
import styles from './Calendar.module.css';

interface CalendarProps {
  year: number;
  month: number;
  transactions: Transaction[];
  startingBalance: number;
  onDayClick: (date: string) => void;
  onEditTransaction: (tx: Transaction) => void;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function getHealthClass(balance: number, startingBalance: number): string {
  if (balance < 0) return styles.negative;
  if (balance < startingBalance * 0.15) return styles.warning;
  return styles.positive;
}

export function Calendar({
  year,
  month,
  transactions,
  startingBalance,
  onDayClick,
  onEditTransaction,
}: CalendarProps) {
  const days = useMemo(
    () => buildMonthData(year, month, transactions, startingBalance),
    [year, month, transactions, startingBalance]
  );

  return (
    <div className={styles.calendar}>
      <div className={styles.weekdayRow}>
        {WEEKDAYS.map(d => (
          <div key={d} className={styles.weekday}>{d}</div>
        ))}
      </div>
      <div className={styles.grid}>
        {days.map((day) => (
          <DayCell
            key={day.date}
            day={day}
            startingBalance={startingBalance}
            onClick={() => day.isCurrentMonth && onDayClick(day.date)}
            onEditTransaction={onEditTransaction}
          />
        ))}
      </div>
    </div>
  );
}

interface DayCellProps {
  day: DayData;
  startingBalance: number;
  onClick: () => void;
  onEditTransaction: (tx: Transaction) => void;
}

function DayCell({ day, startingBalance, onClick, onEditTransaction }: DayCellProps) {
  const { isCurrentMonth, isToday, dayOfMonth, transactions: txs, balance, netChange } = day;

  const healthClass = isCurrentMonth ? getHealthClass(balance, startingBalance) : '';
  const hasTransactions = txs.length > 0;

  return (
    <div
      className={`${styles.day} ${!isCurrentMonth ? styles.outside : ''} ${isToday ? styles.today : ''} ${healthClass}`}
      onClick={onClick}
      role={isCurrentMonth ? 'button' : undefined}
      tabIndex={isCurrentMonth ? 0 : undefined}
      onKeyDown={e => { if (e.key === 'Enter') onClick(); }}
    >
      <div className={styles.dayHeader}>
        <span className={`${styles.dayNumber} ${isToday ? styles.todayNumber : ''}`}>
          {dayOfMonth}
        </span>
        {isCurrentMonth && (
          <span className={styles.dayBalance}>
            {formatCompact(balance)}
          </span>
        )}
      </div>

      {isCurrentMonth && hasTransactions && (
        <div className={styles.dayTransactions}>
          {txs.slice(0, 3).map(tx => (
            <button
              key={tx.id}
              className={`${styles.txPill} ${tx.type === 'income' ? styles.txIncome : styles.txExpense}`}
              onClick={e => {
                e.stopPropagation();
                onEditTransaction(tx);
              }}
              title={`${tx.label}: ${formatCurrency(tx.amount)}`}
            >
              <span
                className={styles.txDot}
                style={{ background: CATEGORIES[tx.category].color }}
              />
              <span className={styles.txLabel}>{tx.label}</span>
              <span className={styles.txAmount}>
                {tx.type === 'income' ? '+' : '-'}{formatCompact(tx.amount)}
              </span>
              {tx.recurrence !== 'none' && (
                <Repeat size={10} className={styles.txRecurring} />
              )}
            </button>
          ))}
          {txs.length > 3 && (
            <span className={styles.txMore}>+{txs.length - 3} more</span>
          )}
        </div>
      )}

      {isCurrentMonth && netChange !== 0 && (
        <div className={`${styles.netChange} ${netChange > 0 ? styles.netPositive : styles.netNegative}`}>
          {netChange > 0 ? (
            <TrendingUp size={11} />
          ) : (
            <TrendingDown size={11} />
          )}
          <span>{netChange > 0 ? '+' : ''}{formatCompact(netChange)}</span>
        </div>
      )}
    </div>
  );
}
