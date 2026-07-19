import { InvoiceStatus } from '@prisma/client';
import {
  assertDueDateOnOrAfterInvoiceDate,
  calculateInvoiceAmounts,
  deriveInvoiceStatus,
} from './invoice-calculations';

describe('invoice calculations', () => {
  it('calculates subtotal, tax, total and balance on the server side', () => {
    expect(
      calculateInvoiceAmounts({
        quantity: 2,
        rate: 1000,
        taxPercent: 10,
        discount: 20,
        totalPaid: 1451.34,
      }),
    ).toEqual({
      invoiceSubTotal: 2000,
      totalTax: 200,
      totalDiscount: 20,
      totalAmount: 2180,
      totalPaid: 1451.34,
      balanceAmount: 728.66,
    });
  });

  it('derives Overdue without changing paid invoices', () => {
    const today = new Date('2026-07-19T00:00:00.000Z');

    expect(
      deriveInvoiceStatus(InvoiceStatus.Pending, '2026-07-03', today),
    ).toBe('Overdue');
    expect(deriveInvoiceStatus(InvoiceStatus.Paid, '2026-07-03', today)).toBe(
      InvoiceStatus.Paid,
    );
    expect(deriveInvoiceStatus(InvoiceStatus.Draft, '2026-08-01', today)).toBe(
      InvoiceStatus.Draft,
    );
  });

  it('rejects due dates before invoice dates', () => {
    expect(() =>
      assertDueDateOnOrAfterInvoiceDate('2026-07-10', '2026-07-09'),
    ).toThrow('dueDate must be on or after invoiceDate');

    expect(() =>
      assertDueDateOnOrAfterInvoiceDate('2026-07-10', '2026-07-10'),
    ).not.toThrow();
  });
});
