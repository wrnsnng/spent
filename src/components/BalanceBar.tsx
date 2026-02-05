import { useMemo } from 'react';
import type { Transaction } from '../types';
import { buildMonthData } from '../utils/dates';
import { formatCurrency } from '../utils/format';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import styles from './BalanceBar.module.css';

interface BalanceBarProps {
  year: number;
  month: number;
  transactions: Transaction[];
  startingBalance: number;
}

export function BalanceBar({ year, month, transactions, startingBalance }: BalanceBarProps) {
  const { totalIncome, totalExpenses, endBalance, sparkData } = useMemo(() => {
    const days = buildMonthData(year, month, transactions, startingBalance);
    const monthDays = days.filter(d => d.isCurrentMonth);

    let income = 0;
    let expenses = 0;

    for (const day of monthDays) {
      for (const tx of day.transactions) {
        if (tx.type === 'income') income += tx.amount;
        else expenses += tx.amount;
      }
    }

    const last = monthDays[monthDays.length - 1];
    const balances = monthDays.map(d => d.balance);
    const maxBal = Math.max(...balances);
    const minBal = Math.min(...balances);
    const range = maxBal - minBal || 1;

    return {
      totalIncome: income,
      totalExpenses: expenses,
      endBalance: last?.balance ?? startingBalance,
      sparkData: balances.map(b => ((b - minBal) / range) * 100),
    };
  }, [year, month, transactions, startingBalance]);

  const netChange = totalIncome - totalExpenses;

  return (
    <div className={styles.bar}>
      <div className={styles.stat}>
        <span className={styles.statLabel}>Projected end of month</span>
        <span className={`${styles.statValue} ${endBalance < 0 ? styles.negative : ''}`}>
          {formatCurrency(endBalance)}
        </span>
      </div>

      <div className={styles.sparkContainer}>
        <svg
          className={styles.spark}
          viewBox={`0 0 ${sparkData.length - 1} 100`}
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.15" />
              <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d={`M0,${100 - sparkData[0]} ${sparkData.map((v, i) => `L${i},${100 - v}`).join(' ')} L${sparkData.length - 1},100 L0,100 Z`}
            fill="url(#sparkGrad)"
          />
          <path
            d={`M0,${100 - sparkData[0]} ${sparkData.map((v, i) => `L${i},${100 - v}`).join(' ')}`}
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      <div className={styles.stats}>
        <div className={styles.miniStat}>
          <TrendingUp size={13} className={styles.iconPositive} />
          <span className={styles.miniLabel}>Income</span>
          <span className={styles.miniValue}>{formatCurrency(totalIncome)}</span>
        </div>
        <div className={styles.miniStat}>
          <TrendingDown size={13} className={styles.iconNegative} />
          <span className={styles.miniLabel}>Expenses</span>
          <span className={styles.miniValue}>{formatCurrency(totalExpenses)}</span>
        </div>
        <div className={styles.miniStat}>
          <Minus size={13} className={styles.iconNeutral} />
          <span className={styles.miniLabel}>Net</span>
          <span className={`${styles.miniValue} ${netChange >= 0 ? styles.positive : styles.negative}`}>
            {netChange >= 0 ? '+' : ''}{formatCurrency(netChange)}
          </span>
        </div>
      </div>
    </div>
  );
}
