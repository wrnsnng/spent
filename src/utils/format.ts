export function formatCurrency(amount: number): string {
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (amount < 0) return `-$${formatted}`;
  return `$${formatted}`;
}

export function formatCompact(amount: number): string {
  const abs = Math.abs(amount);
  if (abs >= 1000) {
    const k = (abs / 1000).toFixed(abs >= 10000 ? 0 : 1);
    return `${amount < 0 ? '-' : ''}$${k}k`;
  }
  return formatCurrency(amount);
}
