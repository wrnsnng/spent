import { useState, useCallback, useEffect } from 'react';
import type { AppState, Transaction } from '../types';
import { loadState, saveState } from '../utils/storage';
import { v4 as uuid } from 'uuid';

export function useAppState() {
  const [state, setState] = useState<AppState>(loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const setStartingBalance = useCallback((balance: number) => {
    setState(prev => ({ ...prev, startingBalance: balance }));
  }, []);

  const addTransaction = useCallback((tx: Omit<Transaction, 'id'>) => {
    setState(prev => ({
      ...prev,
      transactions: [...prev.transactions, { ...tx, id: uuid() }],
    }));
  }, []);

  const updateTransaction = useCallback((id: string, updates: Partial<Transaction>) => {
    setState(prev => ({
      ...prev,
      transactions: prev.transactions.map(tx =>
        tx.id === id ? { ...tx, ...updates } : tx
      ),
    }));
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      transactions: prev.transactions.filter(tx => tx.id !== id),
    }));
  }, []);

  return {
    state,
    setStartingBalance,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  };
}
