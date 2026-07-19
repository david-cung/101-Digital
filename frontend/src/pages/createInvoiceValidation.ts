export type CreateInvoiceFormState = {
  customerName: string;
  customerEmail: string;
  customerMobile: string;
  customerAddress: string;
  invoiceNumber: string;
  invoiceReference: string;
  invoiceDate: string;
  dueDate: string;
  currency: string;
  description: string;
  itemName: string;
  itemQuantity: string;
  itemRate: string;
  taxPercent: string;
  discount: string;
};

export type CreateInvoiceErrors = Partial<
  Record<keyof CreateInvoiceFormState, string>
>;

export const emptyCreateInvoiceForm: CreateInvoiceFormState = {
  customerName: "",
  customerEmail: "",
  customerMobile: "",
  customerAddress: "",
  invoiceNumber: "",
  invoiceReference: "",
  invoiceDate: "",
  dueDate: "",
  currency: "AUD",
  description: "",
  itemName: "",
  itemQuantity: "1",
  itemRate: "",
  taxPercent: "10",
  discount: "0",
};

export function validateCreateInvoiceForm(
  form: CreateInvoiceFormState,
): CreateInvoiceErrors {
  const errors: CreateInvoiceErrors = {};

  if (!form.customerName.trim()) {
    errors.customerName = "Customer name is required.";
  }

  if (!/^\S+@\S+\.\S+$/.test(form.customerEmail.trim())) {
    errors.customerEmail = "A valid customer email is required.";
  }

  if (!form.invoiceNumber.trim()) {
    errors.invoiceNumber = "Invoice number is required.";
  }

  if (!form.invoiceDate) {
    errors.invoiceDate = "Invoice date is required.";
  }

  if (!form.dueDate) {
    errors.dueDate = "Due date is required.";
  }

  if (form.invoiceDate && form.dueDate && form.dueDate < form.invoiceDate) {
    errors.dueDate = "Due date must be on or after invoice date.";
  }

  if (!/^[A-Z]{3}$/.test(form.currency.trim().toUpperCase())) {
    errors.currency = "Currency must be a 3-letter code.";
  }

  if (!form.itemName.trim()) {
    errors.itemName = "Item name is required.";
  }

  const quantity = Number(form.itemQuantity);
  if (!Number.isInteger(quantity) || quantity <= 0) {
    errors.itemQuantity = "Quantity must be a positive integer.";
  }

  const rate = Number(form.itemRate);
  if (!Number.isFinite(rate) || rate <= 0) {
    errors.itemRate = "Rate must be a positive number.";
  }

  const tax = Number(form.taxPercent || 10);
  if (!Number.isFinite(tax) || tax < 0) {
    errors.taxPercent = "Tax must be a non-negative number.";
  }

  const discount = Number(form.discount || 0);
  if (!Number.isFinite(discount) || discount < 0) {
    errors.discount = "Discount must be a non-negative number.";
  }

  return errors;
}
