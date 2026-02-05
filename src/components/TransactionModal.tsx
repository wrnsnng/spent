import { useState, useRef, useEffect } from 'react';
import type { Transaction, TransactionType, Category, RecurrenceFrequency } from '../types';
import { CATEGORIES, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../utils/categories';
import { formatCurrency } from '../utils/format';
import { getTransactionsForDate } from '../utils/dates';
import { X, Trash2, Repeat, Plus } from 'lucide-react';
import styles from './TransactionModal.module.css';

interface TransactionModalProps {
  date: string;
  editingTransaction: Transaction | null;
  transactions: Transaction[];
  onAdd: (tx: Omit<Transaction, 'id'>) => void;
  onUpdate: (id: string, updates: Partial<Transaction>) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

const RECURRENCE_OPTIONS: { value: RecurrenceFrequency; label: string }[] = [
  { value: 'none', label: 'One-time' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'biweekly', label: 'Every 2 weeks' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
];

function formatDateDisplay(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function TransactionModal({
  date,
  editingTransaction,
  transactions,
  onAdd,
  onUpdate,
  onDelete,
  onClose,
}: TransactionModalProps) {
  const isEditing = editingTransaction !== null;
  const [type, setType] = useState<TransactionType>(editingTransaction?.type ?? 'expense');
  const [amount, setAmount] = useState(editingTransaction?.amount.toString() ?? '');
  const [label, setLabel] = useState(editingTransaction?.label ?? '');
  const [category, setCategory] = useState<Category>(editingTransaction?.category ?? 'other');
  const [recurrence, setRecurrence] = useState<RecurrenceFrequency>(
    editingTransaction?.recurrence ?? 'none'
  );
  const [showForm, setShowForm] = useState(isEditing);

  const amountRef = useRef<HTMLInputElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const dayTransactions = getTransactionsForDate(transactions, date);

  useEffect(() => {
    if (showForm && amountRef.current) {
      amountRef.current.focus();
    }
  }, [showForm]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const categoryOptions = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0 || !label.trim()) return;

    if (isEditing && editingTransaction) {
      onUpdate(editingTransaction.id, {
        type,
        amount: amt,
        label: label.trim(),
        category,
        recurrence,
      });
    } else {
      onAdd({
        type,
        amount: amt,
        label: label.trim(),
        category,
        date,
        recurrence,
      });
    }
    onClose();
  };

  const handleDelete = () => {
    if (editingTransaction) {
      onDelete(editingTransaction.id);
      onClose();
    }
  };

  return (
    <div className={styles.overlay} ref={overlayRef} onClick={e => {
      if (e.target === overlayRef.current) onClose();
    }}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <div>
            <h2 className={styles.title}>{formatDateDisplay(date)}</h2>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* Existing transactions for this day */}
        {dayTransactions.length > 0 && !isEditing && (
          <div className={styles.existing}>
            {dayTransactions.map(tx => (
              <button
                key={tx.id}
                className={styles.existingItem}
                onClick={() => {
                  setShowForm(true);
                  setType(tx.type);
                  setAmount(tx.amount.toString());
                  setLabel(tx.label);
                  setCategory(tx.category);
                  setRecurrence(tx.recurrence);
                  // Hack: need to treat as editing
                  // We'll close and reopen with edit
                }}
              >
                <span
                  className={styles.existingDot}
                  style={{ background: CATEGORIES[tx.category].color }}
                />
                <span className={styles.existingLabel}>{tx.label}</span>
                <span className={`${styles.existingAmount} ${tx.type === 'income' ? styles.income : styles.expense}`}>
                  {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                </span>
                {tx.recurrence !== 'none' && (
                  <Repeat size={12} className={styles.existingRecurring} />
                )}
              </button>
            ))}
          </div>
        )}

        {/* Add new button */}
        {!showForm && !isEditing && (
          <button className={styles.addBtn} onClick={() => setShowForm(true)}>
            <Plus size={16} />
            <span>Add transaction</span>
          </button>
        )}

        {/* Form */}
        {(showForm || isEditing) && (
          <form onSubmit={handleSubmit} className={styles.form}>
            {/* Type toggle */}
            <div className={styles.typeToggle}>
              <button
                type="button"
                className={`${styles.typeBtn} ${type === 'expense' ? styles.typeBtnActive : ''}`}
                onClick={() => { setType('expense'); setCategory('other'); }}
              >
                Expense
              </button>
              <button
                type="button"
                className={`${styles.typeBtn} ${type === 'income' ? styles.typeBtnActive : ''} ${type === 'income' ? styles.typeBtnIncome : ''}`}
                onClick={() => { setType('income'); setCategory('salary'); }}
              >
                Income
              </button>
            </div>

            {/* Amount */}
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Amount</label>
              <div className={styles.amountWrap}>
                <span className={styles.amountPrefix}>$</span>
                <input
                  ref={amountRef}
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className={styles.amountInput}
                  required
                />
              </div>
            </div>

            {/* Label */}
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Label</label>
              <input
                type="text"
                placeholder={type === 'income' ? 'e.g. Salary' : 'e.g. Rent, Netflix'}
                value={label}
                onChange={e => setLabel(e.target.value)}
                className={styles.textInput}
                required
              />
            </div>

            {/* Category */}
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Category</label>
              <div className={styles.categoryGrid}>
                {categoryOptions.map(cat => (
                  <button
                    key={cat}
                    type="button"
                    className={`${styles.categoryBtn} ${category === cat ? styles.categoryActive : ''}`}
                    style={{
                      '--cat-color': CATEGORIES[cat].color,
                      '--cat-bg': CATEGORIES[cat].bg,
                    } as React.CSSProperties}
                    onClick={() => setCategory(cat)}
                  >
                    {CATEGORIES[cat].label}
                  </button>
                ))}
              </div>
            </div>

            {/* Recurrence */}
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Repeats</label>
              <select
                value={recurrence}
                onChange={e => setRecurrence(e.target.value as RecurrenceFrequency)}
                className={styles.selectInput}
              >
                {RECURRENCE_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            {/* Actions */}
            <div className={styles.actions}>
              {isEditing && (
                <button
                  type="button"
                  className={styles.deleteBtn}
                  onClick={handleDelete}
                >
                  <Trash2 size={14} />
                  <span>Delete</span>
                </button>
              )}
              <div className={styles.actionsSpacer} />
              <button type="button" className={styles.cancelBtn} onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className={styles.saveBtn}>
                {isEditing ? 'Save changes' : 'Add'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
