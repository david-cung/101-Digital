# Technical Design - SimpleInvoice

## Architecture overview

SimpleInvoice is implemented as a monorepo:

- `backend`: NestJS REST API, TypeScript, Prisma, PostgreSQL.
- `frontend`: React + TypeScript SPA, Vite build, Nginx Docker runtime.
- `docker-compose.yml`: PostgreSQL, backend, and frontend orchestration.

The backend follows NestJS module boundaries:

- `AuthModule`: login, JWT signing, JWT strategy, current user profile.
- `InvoicesModule`: invoice list/detail/create endpoints and business rules.
- `PrismaModule`: database client lifecycle.
- `common`: cross-cutting filters, decorators, and request/user types.

Business logic is intentionally kept out of controllers. Controllers handle HTTP routing and DTO binding; services handle authorization context, persistence orchestration, and business rule application. Pure invoice calculations and status derivation live in `src/invoices/utils` for isolated unit testing.

## Folder structure

```text
simple-invoice/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── auth/
│   │   ├── common/
│   │   ├── database/
│   │   └── invoices/
│   ├── test/
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── auth/
│   │   ├── components/
│   │   ├── lib/
│   │   └── pages/
│   └── Dockerfile
├── docs/
└── docker-compose.yml
```

## Data model

PostgreSQL is used through Prisma.

Entities:

- `User`: reviewer/login account with unique email and bcrypt password hash.
- `Invoice`: invoice header, embedded customer snapshot, calculated totals, persisted status.
- `InvoiceItem`: line items in a separate table. The UI/API currently creates exactly one item, but the schema supports multiple items later.

Customer data is embedded on `Invoice` because an invoice should preserve the billing snapshot used at the time of issue. This is explicitly permitted by the assessment.

Persisted invoice status enum:

- `Draft`
- `Pending`
- `Paid`

`Overdue` is never persisted. It is derived at read time.

Indexes and constraints:

- Unique `User.email`.
- Unique `Invoice.invoiceNumber`.
- Indexes on `status`, `invoiceDate`, `dueDate`, `totalAmount`, and `customerFullname`.
- Cascading delete from invoice to invoice item.

## Business logic

Invoice amount calculation:

```text
subTotal      = quantity * rate
taxAmount     = subTotal * (taxPercent / 100)
totalAmount   = subTotal + taxAmount - discount
balanceAmount = totalAmount - totalPaid
```

New invoices:

- Always persisted as `Draft`.
- Use backend-calculated totals.
- Default `taxPercent` to 10.
- Default `discount` to 0.
- Default `totalPaid` to 0.

Overdue derivation:

```text
if persisted status != Paid and dueDate < today:
  return Overdue
else:
  return persisted status
```

Filtering by `Draft` or `Pending` excludes invoices that would be derived as `Overdue`, so list filter results match the response status seen by users.

## API contract

Base URL: backend root, no global prefix.

Swagger UI: `/api/docs`.

### Auth

`POST /auth/login`

Request:

```json
{
  "email": "reviewer@simpleinvoice.local",
  "password": "Password123!"
}
```

Response:

```json
{
  "accessToken": "...",
  "expiresIn": 3600,
  "user": {
    "id": "ad1e0902-1928-4345-b513-60c86c94fc91",
    "email": "reviewer@simpleinvoice.local",
    "fullname": "SimpleInvoice Reviewer"
  }
}
```

`GET /auth/me`

- Requires Bearer JWT.
- Returns the current user profile without password hash.

### Invoices

All `/invoices` endpoints require Bearer JWT.

`GET /invoices`

Query:

- `page`: integer, starts at 1.
- `pageSize`: integer, 1 to 100.
- `sortBy`: `invoiceDate`, `dueDate`, `totalAmount`.
- `ordering`: `ASC`, `DESC`.
- `status`: `Draft`, `Pending`, `Paid`, `Overdue`.
- `keyword`: case-insensitive partial search on invoice number or customer name.
- `fromDate`: `YYYY-MM-DD`, filters invoice date on/after.
- `toDate`: `YYYY-MM-DD`, filters invoice date on/before.

Response:

```json
{
  "data": [],
  "paging": {
    "page": 1,
    "pageSize": 10,
    "total": 37
  }
}
```

`GET /invoices/:id`

- Returns invoice header, embedded customer, line items, calculated totals, balance, and derived status.

`POST /invoices`

Request:

```json
{
  "customerName": "Paul",
  "customerEmail": "paul@101digital.io",
  "customerMobile": "947717364111",
  "customerAddress": "Singapore",
  "invoiceNumber": "IV1780488206995",
  "invoiceReference": "#5721662",
  "invoiceDate": "2026-06-03",
  "dueDate": "2026-07-03",
  "currency": "AUD",
  "description": "Invoice is issued to Kanglee",
  "itemName": "Honda RC150",
  "itemQuantity": 2,
  "itemRate": 1000,
  "taxPercent": 10,
  "discount": 20
}
```

## Validation

Backend validation uses NestJS `ValidationPipe` with:

- `whitelist: true`
- `transform: true`
- `forbidNonWhitelisted: true`

DTOs use `class-validator` and `class-transformer`.

Validation examples:

- Email must be valid.
- Invoice number is required and unique.
- Due date must be on or after invoice date.
- Currency must be a three-letter code.
- Quantity must be a positive integer.
- Rate must be positive.
- Tax and discount must be non-negative.

The frontend mirrors the create-invoice validation to give immediate feedback, while the backend remains the source of truth.

## Authentication and authorization

JWT access tokens are used for stateless auth.

- JWT secret is read from `JWT_SECRET`.
- Expiration is read from `JWT_EXPIRES_IN`, defaulting to 3600 seconds.
- `/invoices/*` and `/auth/me` are guarded by `JwtAuthGuard`.
- Passwords are hashed with bcrypt.
- The frontend stores the access token in `sessionStorage` and centralizes API calls in `src/api/client.ts`.

Production hardening option: move tokens to HttpOnly secure cookies with CSRF protection.

## Error handling

A global exception filter normalizes error responses:

```json
{
  "statusCode": 404,
  "message": "Invoice not found",
  "error": "Not Found"
}
```

Unknown errors return `500` without stack traces or sensitive details.

## Transactions and concurrency

Invoice creation uses a Prisma transaction for invoice + item persistence. The service checks invoice number before creation for a user-friendly `409 Conflict`, and the database unique constraint remains the final concurrency guard. Prisma `P2002` is mapped to the same conflict response.

The current API does not expose idempotency keys because the assessment does not require duplicate-safe retries beyond unique invoice numbers. If this were production, `POST /invoices` could accept an `Idempotency-Key` header and store request hashes.

## Caching

No application cache is used. Invoice list supports server-side pagination, database filtering, indexed sorting fields, and constrained page size. This keeps behavior simple and correct for the assessment scale.

## Security considerations

Implemented:

- Server-side validation and whitelist.
- Bcrypt password hashing.
- JWT guard on protected endpoints.
- CORS origin from environment.
- No real secrets committed.
- Consistent error responses without stack traces.
- Database unique constraint on invoice number.

Production additions:

- Secret manager.
- Rate limiting for auth.
- Audit logging.
- HttpOnly cookie auth or token rotation.
- CSP/security headers at the frontend gateway.
- Dependency scanning in CI.

## Performance considerations

- Server-side pagination limits result size.
- Indexes support common filter/sort fields.
- Search is case-insensitive partial matching on invoice number/customer name. For very large datasets, this should become trigram/full-text indexed search.

## Testing strategy

Backend:

- Unit tests for calculation, overdue derivation, and due-date validation.
- Unit tests for invoice service list/create/detail/conflict behavior.
- E2E tests for login, auth guard, create invoice, list invoice, duplicate invoice number, and invalid due date. E2E uses a Prisma fake so tests are deterministic without requiring a local database.
- Docker smoke tests for auth, protected routes, list pagination/sort, search, derived Overdue filtering, detail, create, duplicate invoice number, invalid due date, and PostgreSQL persistence.

Frontend:

- Unit tests for money/status formatting.
- Unit tests for create-invoice client validation.
- Component tests for login screen render and required-field validation.

## Deployment strategy

Docker Compose starts:

- PostgreSQL on host port `5433` by default, configurable with `POSTGRES_HOST_PORT`.
- Backend on host port `3000`.
- Frontend on host port `5173`.

Backend container startup runs:

```bash
npm run migrate:deploy && npm run seed && npm run start:prod
```

This gives reviewers a populated database from a clean Docker volume. The seed is idempotent: it upserts deterministic reviewer/sample records and preserves non-seed invoices. In production, seed would still normally run as a one-off release/admin command rather than every app start.
