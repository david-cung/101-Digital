import type {
  CreateInvoicePayload,
  InvoiceDetail,
  InvoiceListParams,
  InvoiceListResponse,
  LoginResponse,
  UserProfile,
} from "./types";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ??
  "http://localhost:3000";

export class ApiError extends Error {
  readonly statusCode: number;
  readonly details?: unknown;

  constructor(message: string, statusCode: number, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestInit & { token?: string } = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");

  if (options.token) {
    headers.set("Authorization", `Bearer ${options.token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const isJson = response.headers
    .get("content-type")
    ?.includes("application/json");
  const body = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const message = Array.isArray(body?.message)
      ? body.message.join(", ")
      : body?.message || response.statusText;
    throw new ApiError(message, response.status, body);
  }

  return body as T;
}

export function login(email: string, password: string) {
  return apiRequest<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function getCurrentUser(token: string) {
  return apiRequest<UserProfile>("/auth/me", { token });
}

export function listInvoices(token: string, params: InvoiceListParams) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  });

  return apiRequest<InvoiceListResponse>(`/invoices?${query.toString()}`, {
    token,
  });
}

export function getInvoice(token: string, id: string) {
  return apiRequest<InvoiceDetail>(`/invoices/${id}`, { token });
}

export function createInvoice(token: string, payload: CreateInvoicePayload) {
  return apiRequest<InvoiceDetail>("/invoices", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}
