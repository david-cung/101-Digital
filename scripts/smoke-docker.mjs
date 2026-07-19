const apiBaseUrl = process.env.SMOKE_API_BASE_URL ?? "http://localhost:3000";
const reviewerEmail =
  process.env.SMOKE_REVIEWER_EMAIL ?? "reviewer@simpleinvoice.local";
const reviewerPassword = process.env.SMOKE_REVIEWER_PASSWORD ?? "Password123!";
const invoiceNumber = `IV-SMOKE-${Date.now()}`;

async function request(path, options = {}) {
  const response = await fetch(`${apiBaseUrl}${path}`, options);
  const text = await response.text();
  let body = text;

  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    // Non-JSON responses are expected for the root health endpoint.
  }

  return { response, body };
}

function assert(condition, label, detail = "") {
  if (!condition) {
    throw new Error(`${label}${detail ? `: ${detail}` : ""}`);
  }

  console.log(`PASS ${label}`);
}

const jsonHeaders = { "Content-Type": "application/json" };

const root = await request("/");
assert(
  root.response.status === 200 && root.body === "SimpleInvoice API",
  "root health",
);

const unauthenticatedList = await request("/invoices");
assert(
  unauthenticatedList.response.status === 401,
  "invoice list rejects missing JWT",
);

const login = await request("/auth/login", {
  method: "POST",
  headers: jsonHeaders,
  body: JSON.stringify({
    email: reviewerEmail,
    password: reviewerPassword,
  }),
});
assert(
  login.response.status === 200 && login.body.accessToken,
  "login returns JWT",
);

const authHeaders = {
  ...jsonHeaders,
  Authorization: `Bearer ${login.body.accessToken}`,
};

const currentUser = await request("/auth/me", { headers: authHeaders });
assert(
  currentUser.response.status === 200 &&
    currentUser.body.email === reviewerEmail,
  "current user profile",
);

const list = await request(
  "/invoices?page=1&pageSize=5&sortBy=invoiceDate&ordering=DESC",
  { headers: authHeaders },
);
assert(
  list.response.status === 200 &&
    list.body.paging.total >= 37 &&
    list.body.data.length <= 5,
  "list pagination/sort",
);

const search = await request("/invoices?keyword=paul&page=1&pageSize=10", {
  headers: authHeaders,
});
assert(
  search.response.status === 200 &&
    search.body.data.some(
      (invoice) => invoice.invoiceNumber === "IV1780488206995",
    ),
  "keyword search partial/case-insensitive",
);

const appendixInvoice = search.body.data.find(
  (invoice) => invoice.invoiceNumber === "IV1780488206995",
);

const overdue = await request(
  "/invoices?keyword=paul&status=Overdue&page=1&pageSize=10",
  { headers: authHeaders },
);
assert(
  overdue.response.status === 200 &&
    overdue.body.data.some(
      (invoice) =>
        invoice.invoiceNumber === "IV1780488206995" &&
        invoice.status === "Overdue",
    ),
  "derived overdue filter",
);

const detail = await request(`/invoices/${appendixInvoice.invoiceId}`, {
  headers: authHeaders,
});
assert(
  detail.response.status === 200 &&
    detail.body.items.length === 1 &&
    detail.body.balanceAmount === 728.66,
  "invoice detail from seeded DB",
);

const missingDetail = await request(
  "/invoices/00000000-0000-4000-8000-999999999999",
  { headers: authHeaders },
);
assert(missingDetail.response.status === 404, "invoice detail not found");

const createPayload = {
  customerName: "Smoke Customer",
  customerEmail: "smoke@example.com",
  invoiceNumber,
  invoiceDate: "2026-07-19",
  dueDate: "2026-08-19",
  currency: "AUD",
  itemName: "Smoke Item",
  itemQuantity: 2,
  itemRate: 1000,
  taxPercent: 10,
  discount: 20,
};

const create = await request("/invoices", {
  method: "POST",
  headers: authHeaders,
  body: JSON.stringify(createPayload),
});
assert(
  create.response.status === 201 &&
    create.body.invoiceNumber === invoiceNumber &&
    create.body.status === "Draft" &&
    create.body.totalAmount === 2180,
  "create invoice with backend totals",
);

const duplicate = await request("/invoices", {
  method: "POST",
  headers: authHeaders,
  body: JSON.stringify(createPayload),
});
assert(duplicate.response.status === 409, "duplicate invoice conflict");

const invalidDate = await request("/invoices", {
  method: "POST",
  headers: authHeaders,
  body: JSON.stringify({
    ...createPayload,
    invoiceNumber: `${invoiceNumber}-BAD`,
    invoiceDate: "2026-08-19",
    dueDate: "2026-07-19",
  }),
});
assert(
  invalidDate.response.status === 400 &&
    Array.isArray(invalidDate.body.message),
  "invalid due date validation",
);

const createdList = await request(
  `/invoices?keyword=${encodeURIComponent(invoiceNumber)}`,
  { headers: authHeaders },
);
assert(
  createdList.response.status === 200 &&
    createdList.body.data.some(
      (invoice) => invoice.invoiceNumber === invoiceNumber,
    ),
  "created invoice appears in list",
);

console.log(`SMOKE_OK ${invoiceNumber}`);
