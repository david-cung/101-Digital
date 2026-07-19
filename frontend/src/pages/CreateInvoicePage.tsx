import { useState, type ChangeEvent, type FormEvent } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ApiError, createInvoice } from "../api/client";
import type { CreateInvoicePayload } from "../api/types";
import { useAuth } from "../auth/useAuth";
import {
  emptyCreateInvoiceForm,
  validateCreateInvoiceForm,
  type CreateInvoiceErrors,
  type CreateInvoiceFormState,
} from "./createInvoiceValidation";

export function CreateInvoicePage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState<CreateInvoiceFormState>(
    emptyCreateInvoiceForm,
  );
  const [errors, setErrors] = useState<CreateInvoiceErrors>({});
  const [apiError, setApiError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const updateField =
    (field: keyof CreateInvoiceFormState) =>
    (
      event: ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => {
      setForm((current) => ({
        ...current,
        [field]: event.target.value,
      }));
      setErrors((current) => ({ ...current, [field]: undefined }));
      setApiError("");
    };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    const nextErrors = validateCreateInvoiceForm(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0 || !token) {
      return;
    }

    const payload: CreateInvoicePayload = {
      customerName: form.customerName.trim(),
      customerEmail: form.customerEmail.trim(),
      customerMobile: form.customerMobile.trim() || undefined,
      customerAddress: form.customerAddress.trim() || undefined,
      invoiceNumber: form.invoiceNumber.trim(),
      invoiceReference: form.invoiceReference.trim() || undefined,
      invoiceDate: form.invoiceDate,
      dueDate: form.dueDate,
      currency: form.currency.trim().toUpperCase(),
      description: form.description.trim() || undefined,
      itemName: form.itemName.trim(),
      itemQuantity: Number(form.itemQuantity),
      itemRate: Number(form.itemRate),
      taxPercent: form.taxPercent ? Number(form.taxPercent) : undefined,
      discount: form.discount ? Number(form.discount) : undefined,
    };

    setSubmitting(true);
    try {
      const invoice = await createInvoice(token, payload);
      navigate("/", {
        replace: true,
        state: { created: invoice.invoiceNumber },
      });
    } catch (err) {
      setApiError(
        err instanceof ApiError
          ? err.message
          : "Unable to create invoice right now.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="content-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">New invoice</p>
          <h1>Create invoice</h1>
        </div>
        <button
          className="secondary-button"
          type="button"
          onClick={() => navigate("/")}
          title="Back to invoice list"
        >
          <ArrowLeft size={18} aria-hidden="true" />
          <span>Back</span>
        </button>
      </div>

      <form className="invoice-form" onSubmit={handleSubmit}>
        <fieldset>
          <legend>Customer</legend>
          <label>
            Name
            <input
              value={form.customerName}
              onChange={updateField("customerName")}
            />
            {errors.customerName ? (
              <span className="field-error">{errors.customerName}</span>
            ) : null}
          </label>
          <label>
            Email
            <input
              type="email"
              value={form.customerEmail}
              onChange={updateField("customerEmail")}
            />
            {errors.customerEmail ? (
              <span className="field-error">{errors.customerEmail}</span>
            ) : null}
          </label>
          <label>
            Mobile
            <input
              value={form.customerMobile}
              onChange={updateField("customerMobile")}
            />
          </label>
          <label>
            Address
            <input
              value={form.customerAddress}
              onChange={updateField("customerAddress")}
            />
          </label>
        </fieldset>

        <fieldset>
          <legend>Invoice</legend>
          <label>
            Invoice number
            <input
              value={form.invoiceNumber}
              onChange={updateField("invoiceNumber")}
            />
            {errors.invoiceNumber ? (
              <span className="field-error">{errors.invoiceNumber}</span>
            ) : null}
          </label>
          <label>
            Reference
            <input
              value={form.invoiceReference}
              onChange={updateField("invoiceReference")}
            />
          </label>
          <label>
            Invoice date
            <input
              type="date"
              value={form.invoiceDate}
              onChange={updateField("invoiceDate")}
            />
            {errors.invoiceDate ? (
              <span className="field-error">{errors.invoiceDate}</span>
            ) : null}
          </label>
          <label>
            Due date
            <input
              type="date"
              value={form.dueDate}
              onChange={updateField("dueDate")}
            />
            {errors.dueDate ? (
              <span className="field-error">{errors.dueDate}</span>
            ) : null}
          </label>
          <label>
            Currency
            <select value={form.currency} onChange={updateField("currency")}>
              <option value="AUD">AUD</option>
              <option value="USD">USD</option>
              <option value="GBP">GBP</option>
              <option value="SGD">SGD</option>
              <option value="EUR">EUR</option>
            </select>
            {errors.currency ? (
              <span className="field-error">{errors.currency}</span>
            ) : null}
          </label>
          <label className="wide-field">
            Description
            <textarea
              value={form.description}
              onChange={updateField("description")}
              rows={3}
            />
          </label>
        </fieldset>

        <fieldset>
          <legend>Line item</legend>
          <label>
            Item name
            <input value={form.itemName} onChange={updateField("itemName")} />
            {errors.itemName ? (
              <span className="field-error">{errors.itemName}</span>
            ) : null}
          </label>
          <label>
            Quantity
            <input
              type="number"
              min="1"
              value={form.itemQuantity}
              onChange={updateField("itemQuantity")}
            />
            {errors.itemQuantity ? (
              <span className="field-error">{errors.itemQuantity}</span>
            ) : null}
          </label>
          <label>
            Rate
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.itemRate}
              onChange={updateField("itemRate")}
            />
            {errors.itemRate ? (
              <span className="field-error">{errors.itemRate}</span>
            ) : null}
          </label>
          <label>
            Tax (%)
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.taxPercent}
              onChange={updateField("taxPercent")}
            />
            {errors.taxPercent ? (
              <span className="field-error">{errors.taxPercent}</span>
            ) : null}
          </label>
          <label>
            Discount
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.discount}
              onChange={updateField("discount")}
            />
            {errors.discount ? (
              <span className="field-error">{errors.discount}</span>
            ) : null}
          </label>
        </fieldset>

        {apiError ? <p className="form-error">{apiError}</p> : null}

        <div className="form-actions">
          <button
            className="primary-button"
            type="submit"
            disabled={submitting}
          >
            <Save size={18} aria-hidden="true" />
            <span>{submitting ? "Saving..." : "Save invoice"}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
