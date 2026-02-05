import { useState } from 'react';
import { useAppState } from './hooks/useAppState';
import { Calendar } from './components/Calendar';
import { Header } from './components/Header';
import { TransactionModal } from './components/TransactionModal';
import { BalanceBar } from './components/BalanceBar';
import type { Transaction } from './types';
import styles from './App.module.css';

export default function App() {
  const { state, setStartingBalance, addTransaction, updateTransaction, deleteTransaction } = useAppState();
  const [currentDate, setCurrentDate] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const goToPrevMonth = () => {
    setCurrentDate(prev => {
      if (prev.month === 0) return { year: prev.year - 1, month: 11 };
      return { ...prev, month: prev.month - 1 };
    });
  };

  const goToNextMonth = () => {
    setCurrentDate(prev => {
      if (prev.month === 11) return { year: prev.year + 1, month: 0 };
      return { ...prev, month: prev.month + 1 };
    });
  };

  const goToToday = () => {
    const now = new Date();
    setCurrentDate({ year: now.getFullYear(), month: now.getMonth() });
  };

  const handleDayClick = (date: string) => {
    setSelectedDate(date);
    setEditingTransaction(null);
  };

  const handleEditTransaction = (tx: Transaction) => {
    setEditingTransaction(tx);
    setSelectedDate(tx.date);
  };

  const handleCloseModal = () => {
    setSelectedDate(null);
    setEditingTransaction(null);
  };

  return (
    <div className={styles.app}>
      <Header
        year={currentDate.year}
        month={currentDate.month}
        startingBalance={state.startingBalance}
        onSetBalance={setStartingBalance}
        onPrevMonth={goToPrevMonth}
        onNextMonth={goToNextMonth}
        onToday={goToToday}
      />
      <main className={styles.main}>
        <BalanceBar
          year={currentDate.year}
          month={currentDate.month}
          transactions={state.transactions}
          startingBalance={state.startingBalance}
        />
        <Calendar
          year={currentDate.year}
          month={currentDate.month}
          transactions={state.transactions}
          startingBalance={state.startingBalance}
          onDayClick={handleDayClick}
          onEditTransaction={handleEditTransaction}
        />
      </main>
      {selectedDate && (
        <TransactionModal
          date={selectedDate}
          editingTransaction={editingTransaction}
          transactions={state.transactions}
          onAdd={addTransaction}
          onUpdate={updateTransaction}
          onDelete={deleteTransaction}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
}
