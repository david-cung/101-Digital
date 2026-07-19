# SimpleInvoice

Full-stack invoice management app for the 101 Digital Web Engineer Assessment v2.3.1.

## Project overview

Implemented features:

- JWT login and protected routes.
- Invoice list with server-side search, status filter, date filter, sorting, and pagination.
- Invoice detail view with customer, line item, totals, balance, and derived status.
- Create invoice form with one line item and client/server validation.
- Backend-calculated totals.
- PostgreSQL schema, migration, and deterministic seed data.
- Swagger/OpenAPI at `/api/docs`.
- Docker Compose for frontend, backend, and database.

## Technology stack

Required by PDF:

- Frontend: ReactJS + TypeScript.
- Backend: NestJS + TypeScript REST API.
- Database: relational database, PostgreSQL preferred.
- Validation: `class-validator` + `class-transformer`.
- API docs: `@nestjs/swagger`.
- Auth: JWT.
- Docker Compose with frontend, backend, and database.
- Unit tests, plus at least one backend e2e/integration workflow.

Actual versions from lockfiles:

- Node: local `.nvmrc` `20.16.0`; Docker uses Node `20.19-alpine`.
- npm: `10.8.1` locally.
- React: `19.2.7`.
- Vite: `6.4.3`.
- NestJS: `11.1.28`.
- Prisma / `@prisma/client`: `6.19.3`.
- PostgreSQL Docker image: `postgres:16-alpine`.
- Jest: `30.4.2`.
- Vitest: `4.1.10`.

## Default reviewer credentials

```text
Email: reviewer@simpleinvoice.local
Password: Password123!
```

## Ports

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3000`
- Swagger UI: `http://localhost:3000/api/docs`
- PostgreSQL container exposed on host: `localhost:5433`

Docker host ports are configurable in the root `.env` with `FRONTEND_HOST_PORT`, `BACKEND_HOST_PORT`, and `POSTGRES_HOST_PORT`. The default PostgreSQL host port is `5433` to avoid colliding with a local PostgreSQL server on `5432`; containers still communicate with PostgreSQL internally on `db:5432`.

## Run with Docker

```bash
cp .env.example .env
docker compose up --build
```

The backend container runs migrations and seed before starting. Seed upserts the reviewer user and 37 deterministic invoices while preserving non-seed invoices.

After the stack is healthy, run the Docker-backed API smoke test:

```bash
npm run smoke:docker
```

## Run locally without Docker

Prerequisites:

- Node `20.16.0` or newer in the Node 20 line.
- npm.
- PostgreSQL running locally.

```bash
nvm use
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
npm --prefix backend install
npm --prefix frontend install
npm --prefix backend run prisma:generate
npm --prefix backend run migrate:deploy
npm --prefix backend run seed
npm --prefix backend run start:dev
npm --prefix frontend run dev
```

For local PostgreSQL, update `backend/.env`:

```text
DATABASE_URL="postgresql://simple_invoice:simple_invoice_password@localhost:5432/simple_invoice?schema=public"
JWT_SECRET="replace-with-a-long-random-secret"
JWT_EXPIRES_IN=3600
FRONTEND_ORIGIN="http://localhost:5173"
```

## Database commands

```bash
npm --prefix backend run prisma:generate
npm --prefix backend run migrate:deploy
npm --prefix backend run migrate:dev
npm --prefix backend run seed
```

`npm run seed` is intentionally deterministic for assessment review. It upserts the default reviewer plus sample invoices and replaces line items only for those known seed invoices.

## Testing and quality

```bash
npm --prefix backend run format
npm --prefix backend run lint
npm --prefix backend run test
npm --prefix backend run test:e2e
npm --prefix backend run test:cov
npm --prefix backend run build

npm --prefix frontend run format
npm --prefix frontend run lint
npm --prefix frontend run typecheck
npm --prefix frontend run test
npm --prefix frontend run test:coverage
npm --prefix frontend run build

# With Docker stack running
npm run smoke:docker
```

Note: backend e2e tests use supertest and may need permission to open an ephemeral local listener in restricted sandboxes.

## API summary

### Auth

`POST /auth/login`

```json
{
  "email": "reviewer@simpleinvoice.local",
  "password": "Password123!"
}
```

`GET /auth/me`

- Requires Bearer token.

### Invoices

All invoice endpoints require Bearer token.

- `GET /invoices`
- `GET /invoices/:id`
- `POST /invoices`

List query parameters:

- `page`
- `pageSize`
- `sortBy`: `invoiceDate`, `dueDate`, `totalAmount`
- `ordering`: `ASC`, `DESC`
- `status`: `Draft`, `Pending`, `Paid`, `Overdue`
- `keyword`
- `fromDate`
- `toDate`

Create invoice payload:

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

## Assumptions and decisions

- PostgreSQL was selected because it is the preferred DB in the PDF.
- Customer data is embedded on invoices as a billing snapshot.
- The data model supports multiple invoice items later, but the create flow enforces one item now.
- `totalPaid` defaults to 0 for newly created draft invoices.
- `currencySymbol` is derived by the backend from `currency`.
- `Overdue` is derived at read time and never persisted.
- Frontend stores JWT in `sessionStorage`; production should consider HttpOnly secure cookies.

## Known limitations

- Frontend stores JWT in `sessionStorage`; production should consider HttpOnly secure cookies or a short-lived access token flow.
- Backend coverage has no threshold and is intentionally focused on business logic, invoice service behavior, e2e workflow, and Docker smoke rather than blanket line coverage.

## Production considerations

- Move secrets to a secret manager.
- Add auth rate limiting and audit logs.
- Add CI for lint, tests, build, migrations, and Docker build.
- Add monitoring, structured logs, tracing, and health/readiness endpoints.
- Replace startup seed with a one-off release/admin command.
- Add backup/restore strategy for PostgreSQL.
- Add full-text/trigram indexes if invoice search grows large.

## Requirement traceability

See:

- `docs/requirement-analysis.md`
- `docs/technical-design.md`
- `docs/completion-report.md`
