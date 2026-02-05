import { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, CircleDot } from 'lucide-react';
import { getMonthName } from '../utils/dates';
import { formatCurrency } from '../utils/format';
import styles from './Header.module.css';

interface HeaderProps {
  year: number;
  month: number;
  startingBalance: number;
  onSetBalance: (balance: number) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onToday: () => void;
}

export function Header({
  year,
  month,
  startingBalance,
  onSetBalance,
  onPrevMonth,
  onNextMonth,
  onToday,
}: HeaderProps) {
  const [editingBalance, setEditingBalance] = useState(false);
  const [balanceInput, setBalanceInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingBalance && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingBalance]);

  const handleBalanceClick = () => {
    setBalanceInput(startingBalance.toString());
    setEditingBalance(true);
  };

  const handleBalanceSubmit = () => {
    const val = parseFloat(balanceInput);
    if (!isNaN(val)) {
      onSetBalance(val);
    }
    setEditingBalance(false);
  };

  const monthName = getMonthName(month);
  const now = new Date();
  const isCurrentMonth = now.getFullYear() === year && now.getMonth() === month;

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <h1 className={styles.title}>
          <span className={styles.month}>{monthName}</span>
          <span className={styles.year}>{year}</span>
        </h1>
        <div className={styles.nav}>
          <button
            className={styles.navBtn}
            onClick={onPrevMonth}
            aria-label="Previous month"
          >
            <ChevronLeft size={18} strokeWidth={2} />
          </button>
          {!isCurrentMonth && (
            <button
              className={styles.todayBtn}
              onClick={onToday}
              aria-label="Go to today"
            >
              <CircleDot size={14} strokeWidth={2} />
              <span>Today</span>
            </button>
          )}
          <button
            className={styles.navBtn}
            onClick={onNextMonth}
            aria-label="Next month"
          >
            <ChevronRight size={18} strokeWidth={2} />
          </button>
        </div>
      </div>
      <div className={styles.right}>
        <div className={styles.balanceLabel}>Starting balance</div>
        {editingBalance ? (
          <form
            onSubmit={e => { e.preventDefault(); handleBalanceSubmit(); }}
            className={styles.balanceForm}
          >
            <span className={styles.balanceCurrency}>$</span>
            <input
              ref={inputRef}
              type="number"
              step="0.01"
              value={balanceInput}
              onChange={e => setBalanceInput(e.target.value)}
              onBlur={handleBalanceSubmit}
              className={styles.balanceInput}
            />
          </form>
        ) : (
          <button
            className={styles.balanceValue}
            onClick={handleBalanceClick}
            title="Click to edit starting balance"
          >
            {formatCurrency(startingBalance)}
          </button>
        )}
      </div>
    </header>
  );
}
