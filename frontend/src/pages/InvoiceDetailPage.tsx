import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { ApiError, getInvoice } from "../api/client";
import type { InvoiceDetail } from "../api/types";
import { useAuth } from "../auth/useAuth";
import { formatMoney, statusClass } from "../lib/format";

export function InvoiceDetailPage() {
  const { id } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState<InvoiceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token || !id) {
      return;
    }

    let isMounted = true;
    setLoading(true);
    setError("");

    getInvoice(token, id)
      .then((data) => {
        if (isMounted) {
          setInvoice(data);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(
            err instanceof ApiError
              ? err.message
              : "Unable to load invoice right now.",
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [id, token]);

  return (
    <section className="content-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Invoice detail</p>
          <h1>{invoice?.invoiceNumber ?? "Invoice"}</h1>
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

      {loading ? <div className="screen-state">Loading invoice...</div> : null}
      {error ? <p className="form-error">{error}</p> : null}

      {invoice ? (
        <div className="detail-grid">
          <section className="info-panel">
            <h2>Invoice</h2>
            <dl>
              <div>
                <dt>Status</dt>
                <dd>
                  <span className={statusClass(invoice.status)}>
                    {invoice.status}
                  </span>
                </dd>
              </div>
              <div>
                <dt>Invoice date</dt>
                <dd>{invoice.invoiceDate}</dd>
              </div>
              <div>
                <dt>Due date</dt>
                <dd>{invoice.dueDate}</dd>
              </div>
              <div>
                <dt>Reference</dt>
                <dd>{invoice.invoiceReference ?? "-"}</dd>
              </div>
              <div>
                <dt>Description</dt>
                <dd>{invoice.description ?? "-"}</dd>
              </div>
            </dl>
          </section>
          <section className="info-panel">
            <h2>Customer</h2>
            <dl>
              <div>
                <dt>Name</dt>
                <dd>{invoice.customer.fullname}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{invoice.customer.email}</dd>
              </div>
              <div>
                <dt>Mobile</dt>
                <dd>{invoice.customer.mobileNumber ?? "-"}</dd>
              </div>
              <div>
                <dt>Address</dt>
                <dd>{invoice.customer.address ?? "-"}</dd>
              </div>
            </dl>
          </section>
          <section className="info-panel detail-wide">
            <h2>Line item</h2>
            <div className="table-wrap compact">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Quantity</th>
                    <th>Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.name}</td>
                      <td>{item.quantity}</td>
                      <td>
                        {formatMoney(
                          item.rate,
                          invoice.currencySymbol,
                          invoice.currency,
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <section className="info-panel totals-panel">
            <h2>Totals</h2>
            <dl>
              <div>
                <dt>Subtotal</dt>
                <dd>
                  {formatMoney(
                    invoice.invoiceSubTotal,
                    invoice.currencySymbol,
                    invoice.currency,
                  )}
                </dd>
              </div>
              <div>
                <dt>Tax</dt>
                <dd>
                  {formatMoney(
                    invoice.totalTax,
                    invoice.currencySymbol,
                    invoice.currency,
                  )}
                </dd>
              </div>
              <div>
                <dt>Discount</dt>
                <dd>
                  {formatMoney(
                    invoice.totalDiscount,
                    invoice.currencySymbol,
                    invoice.currency,
                  )}
                </dd>
              </div>
              <div>
                <dt>Total</dt>
                <dd>
                  {formatMoney(
                    invoice.totalAmount,
                    invoice.currencySymbol,
                    invoice.currency,
                  )}
                </dd>
              </div>
              <div>
                <dt>Paid</dt>
                <dd>
                  {formatMoney(
                    invoice.totalPaid,
                    invoice.currencySymbol,
                    invoice.currency,
                  )}
                </dd>
              </div>
              <div>
                <dt>Balance</dt>
                <dd>
                  {formatMoney(
                    invoice.balanceAmount,
                    invoice.currencySymbol,
                    invoice.currency,
                  )}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      ) : null}
    </section>
  );
}
