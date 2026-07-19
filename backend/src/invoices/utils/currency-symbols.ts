const symbols: Record<string, string> = {
  AUD: 'AU$',
  USD: '$',
  GBP: '£',
  EUR: '€',
  SGD: 'S$',
};

export function currencySymbolFor(currency: string) {
  const normalized = currency.toUpperCase();
  return symbols[normalized] ?? normalized;
}
