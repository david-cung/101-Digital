# SimpleInvoice

SimpleInvoice is a full-stack invoice management app built with React, NestJS, and PostgreSQL.

The app includes authentication, invoice browsing, invoice detail pages, invoice creation, database migrations, seed data, API documentation, tests, and Docker Compose setup.

## Features

- Email/password login with JWT authentication.
- Protected frontend routes and protected invoice APIs.
- Invoice list with server-side search, status filter, date filter, sorting, and pagination.
- Invoice detail view with customer information, line item, totals, balance, and calculated status.
- Create invoice form with client-side and server-side validation.
- Backend-calculated subtotal, tax, discount, total, paid amount, balance, and invoice status.
- PostgreSQL schema managed by Prisma migrations.
- Deterministic seed data for local development and demo use.
- Swagger/OpenAPI documentation at `/api/docs`.
- Docker Compose setup for frontend, backend, and database.

## Tech Stack

- Frontend: React 19, TypeScript, Vite, Vitest.
- Backend: NestJS 11, TypeScript, Prisma, Jest.
- Database: PostgreSQL 16.
- Auth: JWT with Passport.
- Validation: `class-validator` and `class-transformer`.
- API docs: `@nestjs/swagger`.
- Runtime: Node 20.

## Demo Account

```text
Email: reviewer@simpleinvoice.local
Password: Password123!
```

## Ports

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3000`
- Swagger UI: `http://localhost:3000/api/docs`
- PostgreSQL host port: `localhost:5433`

Docker host ports are configurable in the root `.env` file:

```text
FRONTEND_HOST_PORT=5173
BACKEND_HOST_PORT=3000
POSTGRES_HOST_PORT=5433
```

PostgreSQL defaults to host port `5433` to avoid conflicts with a local PostgreSQL server on `5432`. Containers still connect to the database internally through `db:5432`.

## Run With Docker

```bash
cp .env.example .env
docker compose up --build
```

The backend container runs migrations and seed data before starting the API. Once the stack is running, open:

- Frontend: `http://localhost:5173`
- API docs: `http://localhost:3000/api/docs`

To run a smoke test against the Docker stack:

```bash
npm run smoke:docker
```

## Run Locally

Prerequisites:

- Node `20.16.0` or newer in the Node 20 line.
- npm.
- PostgreSQL running locally.

Install dependencies:

```bash
nvm use
npm --prefix backend install
npm --prefix frontend install
```

Create local environment files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Update `backend/.env` if your local PostgreSQL credentials are different:

```text
DATABASE_URL="postgresql://simple_invoice:simple_invoice_password@localhost:5432/simple_invoice?schema=public"
JWT_SECRET="replace-with-a-long-random-secret"
JWT_EXPIRES_IN=3600
FRONTEND_ORIGIN="http://localhost:5173"
```

Prepare the database:

```bash
npm --prefix backend run prisma:generate
npm --prefix backend run migrate:deploy
npm --prefix backend run seed
```

Start the apps:

```bash
npm --prefix backend run start:dev
npm --prefix frontend run dev
```

## Database Commands

```bash
npm --prefix backend run prisma:generate
npm --prefix backend run migrate:deploy
npm --prefix backend run migrate:dev
npm --prefix backend run seed
```

The seed command is idempotent. It upserts the demo user and sample invoices, and only replaces line items for known seeded invoices.

## Testing

Backend:

```bash
npm --prefix backend run format
npm --prefix backend run lint
npm --prefix backend run test
npm --prefix backend run test:e2e
npm --prefix backend run test:cov
npm --prefix backend run build
```

Frontend:

```bash
npm --prefix frontend run format
npm --prefix frontend run lint
npm --prefix frontend run typecheck
npm --prefix frontend run test
npm --prefix frontend run test:coverage
npm --prefix frontend run build
```

Root scripts:

```bash
npm run format
npm run lint
npm run build
npm test
npm run coverage
npm run smoke:docker
```

## API Overview

### Auth

`POST /auth/login`

```json
{
  "email": "reviewer@simpleinvoice.local",
  "password": "Password123!"
}
```

`GET /auth/me`

Requires a Bearer token.

### Invoices

All invoice endpoints require a Bearer token.

- `GET /invoices`
- `GET /invoices/:id`
- `POST /invoices`

Supported list query parameters:

- `page`
- `pageSize`
- `sortBy`: `invoiceDate`, `dueDate`, `totalAmount`
- `ordering`: `ASC`, `DESC`
- `status`: `Draft`, `Pending`, `Paid`, `Overdue`
- `keyword`
- `fromDate`
- `toDate`

Example create invoice payload:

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

## Notes

- Customer information is stored on each invoice as a billing snapshot.
- The database model supports multiple invoice items, while the current create form accepts one item.
- Newly created invoices start as `Draft`.
- `Overdue` is calculated when invoices are read and is not stored in the database.
- The frontend stores JWT in `sessionStorage`. A production deployment should consider HttpOnly secure cookies or short-lived access tokens with a refresh flow.
