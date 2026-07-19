import { InvoiceStatus } from '@prisma/client';

export type InvoiceCalculationInput = {
  quantity: number;
  rate: number;
  taxPercent?: number;
  discount?: number;
  totalPaid?: number;
};

export type InvoiceAmounts = {
  invoiceSubTotal: number;
  totalTax: number;
  totalDiscount: number;
  totalAmount: number;
  totalPaid: number;
  balanceAmount: number;
};

export type ApiInvoiceStatus = InvoiceStatus | 'Overdue';

const cents = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export function calculateInvoiceAmounts(
  input: InvoiceCalculationInput,
): InvoiceAmounts {
  const taxPercent = input.taxPercent ?? 10;
  const totalDiscount = input.discount ?? 0;
  const totalPaid = input.totalPaid ?? 0;
  const invoiceSubTotal = cents(input.quantity * input.rate);
  const totalTax = cents(invoiceSubTotal * (taxPercent / 100));
  const totalAmount = cents(invoiceSubTotal + totalTax - totalDiscount);
  const balanceAmount = cents(totalAmount - totalPaid);

  return {
    invoiceSubTotal,
    totalTax,
    totalDiscount: cents(totalDiscount),
    totalAmount,
    totalPaid: cents(totalPaid),
    balanceAmount,
  };
}

export function deriveInvoiceStatus(
  persistedStatus: InvoiceStatus,
  dueDate: Date | string,
  today: Date = new Date(),
): ApiInvoiceStatus {
  if (persistedStatus === InvoiceStatus.Paid) {
    return persistedStatus;
  }

  return toDateOnly(dueDate).getTime() < toDateOnly(today).getTime()
    ? 'Overdue'
    : persistedStatus;
}

export function assertDueDateOnOrAfterInvoiceDate(
  invoiceDate: Date | string,
  dueDate: Date | string,
) {
  if (toDateOnly(dueDate).getTime() < toDateOnly(invoiceDate).getTime()) {
    throw new Error('dueDate must be on or after invoiceDate');
  }
}

export function toDateOnly(date: Date | string) {
  const parsed = date instanceof Date ? date : new Date(date);
  return new Date(
    Date.UTC(
      parsed.getUTCFullYear(),
      parsed.getUTCMonth(),
      parsed.getUTCDate(),
    ),
  );
}

export function formatDateOnly(date: Date | string) {
  return toDateOnly(date).toISOString().slice(0, 10);
}
