import { describe, expect, it } from "vitest";
import {
  emptyCreateInvoiceForm,
  validateCreateInvoiceForm,
} from "./createInvoiceValidation";

describe("create invoice validation", () => {
  it("accepts a valid one-line-item invoice form", () => {
    const errors = validateCreateInvoiceForm({
      ...emptyCreateInvoiceForm,
      customerName: "Paul",
      customerEmail: "paul@101digital.io",
      invoiceNumber: "IV-001",
      invoiceDate: "2026-07-19",
      dueDate: "2026-07-20",
      itemName: "Honda RC150",
      itemQuantity: "2",
      itemRate: "1000",
    });

    expect(errors).toEqual({});
  });

  it("rejects invalid dates, quantities and rates before the API call", () => {
    const errors = validateCreateInvoiceForm({
      ...emptyCreateInvoiceForm,
      customerName: "Paul",
      customerEmail: "not-an-email",
      invoiceNumber: "IV-002",
      invoiceDate: "2026-07-20",
      dueDate: "2026-07-19",
      itemName: "Honda RC150",
      itemQuantity: "0",
      itemRate: "-1",
    });

    expect(errors.customerEmail).toBe("A valid customer email is required.");
    expect(errors.dueDate).toBe("Due date must be on or after invoice date.");
    expect(errors.itemQuantity).toBe("Quantity must be a positive integer.");
    expect(errors.itemRate).toBe("Rate must be a positive number.");
  });
});
