import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  RefreshCcw,
  Search,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { ApiError, listInvoices } from "../api/client";
import type { InvoiceListParams, InvoiceListResponse } from "../api/types";
import { useAuth } from "../auth/useAuth";
import { formatMoney, statusClass } from "../lib/format";

const initialParams: InvoiceListParams = {
  page: 1,
  pageSize: 10,
  sortBy: "invoiceDate",
  ordering: "DESC",
  status: "",
  keyword: "",
  fromDate: "",
  toDate: "",
};

export function InvoiceListPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [params, setParams] = useState<InvoiceListParams>(initialParams);
  const [response, setResponse] = useState<InvoiceListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(
    (location.state as { created?: string } | null)?.created
      ? `Invoice ${(location.state as { created: string }).created} created.`
      : "",
  );

  useEffect(() => {
    if (!token) {
      return;
    }

    let isMounted = true;
    setLoading(true);
    setError("");

    listInvoices(token, params)
      .then((data) => {
        if (isMounted) {
          setResponse(data);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(
            err instanceof ApiError
              ? err.message
              : "Unable to load invoices right now.",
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
  }, [params, token]);

  const totalPages = useMemo(() => {
    if (!response) {
      return 1;
    }
    return Math.max(1, Math.ceil(response.paging.total / params.pageSize));
  }, [params.pageSize, response]);

  const updateParam =
    (key: keyof InvoiceListParams) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setNotice("");
      const value =
        key === "pageSize" ? Number(event.target.value) : event.target.value;
      setParams((current) => ({
        ...current,
        [key]: value,
        page: 1,
      }));
    };

  const rows = response?.data ?? [];

  return (
    <section className="content-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Invoices</p>
          <h1>Invoice list</h1>
        </div>
        <button
          className="secondary-button"
          type="button"
          onClick={() => setParams({ ...initialParams })}
          title="Reset filters"
        >
          <RefreshCcw size={18} aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {notice ? <p className="success-banner">{notice}</p> : null}

      <div className="toolbar" aria-label="Invoice filters">
        <label className="search-field">
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            placeholder="Search invoices"
            value={params.keyword}
            onChange={updateParam("keyword")}
          />
        </label>
        <label>
          Status
          <select value={params.status} onChange={updateParam("status")}>
            <option value="">All</option>
            <option value="Draft">Draft</option>
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
            <option value="Overdue">Overdue</option>
          </select>
        </label>
        <label>
          From
          <input
            type="date"
            value={params.fromDate}
            onChange={updateParam("fromDate")}
          />
        </label>
        <label>
          To
          <input
            type="date"
            value={params.toDate}
            onChange={updateParam("toDate")}
          />
        </label>
        <label>
          Sort
          <select value={params.sortBy} onChange={updateParam("sortBy")}>
            <option value="invoiceDate">Invoice date</option>
            <option value="dueDate">Due date</option>
            <option value="totalAmount">Total amount</option>
          </select>
        </label>
        <label>
          Order
          <select value={params.ordering} onChange={updateParam("ordering")}>
            <option value="DESC">DESC</option>
            <option value="ASC">ASC</option>
          </select>
        </label>
      </div>

      {error ? <p className="form-error">{error}</p> : null}
      {loading ? <div className="screen-state">Loading invoices...</div> : null}
      {!loading && !error && rows.length === 0 ? (
        <div className="screen-state">No invoices found.</div>
      ) : null}

      {!loading && rows.length > 0 ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Invoice Number</th>
                <th>Customer Name</th>
                <th>Invoice Date</th>
                <th>Due Date</th>
                <th>Total Amount</th>
                <th>Status</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {rows.map((invoice) => (
                <tr key={invoice.invoiceId}>
                  <td>{invoice.invoiceNumber}</td>
                  <td>{invoice.customerName}</td>
                  <td>{invoice.invoiceDate}</td>
                  <td>{invoice.dueDate}</td>
                  <td>
                    {formatMoney(
                      invoice.totalAmount,
                      invoice.currencySymbol,
                      invoice.currency,
                    )}
                  </td>
                  <td>
                    <span className={statusClass(invoice.status)}>
                      {invoice.status}
                    </span>
                  </td>
                  <td className="table-actions">
                    <button
                      className="icon-button"
                      type="button"
                      onClick={() => navigate(`/invoices/${invoice.invoiceId}`)}
                      title="View invoice"
                      aria-label={`View ${invoice.invoiceNumber}`}
                    >
                      <Eye size={17} aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <div className="pagination">
        <label>
          Page size
          <select value={params.pageSize} onChange={updateParam("pageSize")}>
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </label>
        <div className="page-controls">
          <button
            className="icon-button"
            type="button"
            disabled={params.page <= 1}
            onClick={() =>
              setParams((current) => ({
                ...current,
                page: Math.max(1, current.page - 1),
              }))
            }
            title="Previous page"
            aria-label="Previous page"
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <span>
            Page {params.page} of {totalPages}
          </span>
          <button
            className="icon-button"
            type="button"
            disabled={params.page >= totalPages}
            onClick={() =>
              setParams((current) => ({
                ...current,
                page: Math.min(totalPages, current.page + 1),
              }))
            }
            title="Next page"
            aria-label="Next page"
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
