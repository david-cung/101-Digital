export function formatMoney(
  amount: number,
  currencySymbol: string,
  currency: string,
) {
  return `${currencySymbol}${amount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ${currency}`;
}

export function statusClass(status: string) {
  return `status-badge status-${status.toLowerCase()}`;
}
