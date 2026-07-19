# Completion Report - SimpleInvoice

## Requirement compliance table

| ID     | Yeu cau trong PDF                           | Loai           | Vi tri trien khai                                          | Test tuong ung                 | Trang thai | Ghi chu                                                  |
| ------ | ------------------------------------------- | -------------- | ---------------------------------------------------------- | ------------------------------ | ---------- | -------------------------------------------------------- |
| FR-01  | Login screen with email/password            | Functional     | `frontend/src/pages/LoginPage.tsx`                         | `LoginPage.test.tsx`           | Completed  | Defaults reviewer credentials for assessment convenience |
| FR-02  | Client/server auth validation               | Functional     | `LoginPage.tsx`, `backend/src/auth/dto/login.dto.ts`       | Unit/component + e2e login     | Completed  | ValidationPipe enabled globally                          |
| FR-03  | JWT on successful auth                      | Functional     | `backend/src/auth/auth.service.ts`                         | `test/app.e2e-spec.ts`         | Completed  | `expiresIn` configurable                                 |
| FR-04  | Store token on client                       | Functional     | `frontend/src/auth/AuthContext.tsx`                        | Login page test indirectly     | Completed  | Uses `sessionStorage`                                    |
| FR-05  | Protect routes/resources                    | Functional     | `ProtectedRoute.tsx`, `JwtAuthGuard`                       | Backend e2e 401 test           | Completed  | Frontend redirects unauthenticated users                 |
| FR-06  | Invoice List default after login            | Functional     | `App.tsx`, `InvoiceListPage.tsx`                           | Frontend build                 | Completed  | `/` is protected list route                              |
| FR-07  | List required fields                        | Functional     | `InvoiceListPage.tsx`, `InvoicesService.toListItem`        | E2E create/list                | Completed  | Shows number, customer, dates, amount, status            |
| FR-08  | Search invoice/customer partial insensitive | Functional     | `InvoicesService.buildWhere`                               | Docker smoke + service test    | Completed  | Prisma `contains` + insensitive mode                     |
| FR-09  | Filter by Draft/Pending/Paid/Overdue        | Functional     | `InvoicesService.statusWhere`, frontend toolbar            | Unit + Docker smoke            | Completed  | Overdue filter is derived                                |
| FR-10  | Sort by date/due/amount ASC/DESC            | Functional     | `InvoicesService.list`, frontend toolbar                   | Docker smoke + service test    | Completed  | Server-side sort                                         |
| FR-11  | Server-side pagination                      | Functional     | `InvoicesService.list`                                     | E2E + Docker smoke             | Completed  | Page size max 100                                        |
| FR-12  | Navigate to invoice detail                  | Functional     | `InvoiceDetailPage.tsx`, routes                            | Frontend build                 | Completed  | Row action navigates to `/invoices/:id`                  |
| FR-13  | Detail displays full invoice data           | Functional     | `InvoiceDetailPage.tsx`, `InvoiceDetailDto`                | Frontend/backend build         | Completed  | Includes customer/items/totals/balance                   |
| FR-14  | Create invoice form                         | Functional     | `CreateInvoicePage.tsx`                                    | Validation unit tests          | Completed  | One item form                                            |
| FR-15  | Exactly one item now, model extensible      | Business rule  | UI form, `InvoiceItem` table                               | Build/e2e create               | Completed  | DB supports future multiple items                        |
| FR-16  | New invoices Draft                          | Business rule  | `InvoicesService.create`                                   | Backend e2e                    | Completed  | Persisted `Draft`                                        |
| FR-17  | Unique invoice number                       | Business rule  | Prisma unique constraint, service conflict handling        | Backend e2e duplicate test     | Completed  | DB-level unique index                                    |
| FR-18  | Backend calculates totals                   | Business rule  | `invoice-calculations.ts`, service create                  | Unit + e2e                     | Completed  | Frontend does not send totals                            |
| FR-19  | `POST /auth/login`                          | API            | `AuthController`                                           | Backend e2e                    | Completed  | Swagger documented                                       |
| FR-20  | `GET /auth/me`                              | API            | `AuthController`                                           | AuthProvider startup           | Completed  | JWT protected                                            |
| FR-21  | `GET /invoices` query support               | API            | `InvoicesController`, `InvoicesService`                    | Backend e2e partial            | Completed  | Includes date filters                                    |
| FR-22  | `GET /invoices/:id`                         | API            | `InvoicesController.detail`                                | Build                          | Completed  | UUID parse pipe                                          |
| FR-23  | `POST /invoices`                            | API            | `InvoicesController.create`                                | Backend e2e                    | Completed  | JWT protected                                            |
| FR-24  | Seed Appendix A + 20-50 records             | Deliverable    | `backend/prisma/seed.ts`                                   | Docker startup + host seed     | Completed  | Seeds reviewer plus 37 invoices                          |
| FR-25  | Default reviewer user                       | Deliverable    | `seed.ts`, README                                          | Docker smoke login             | Completed  | Credentials documented and verified                      |
| FR-26  | Seed runnable by `npm run seed`             | Deliverable    | `backend/package.json`                                     | Host command against Docker DB | Completed  | Loads env and seeds PostgreSQL                           |
| FR-27  | Swagger `/api/docs`                         | Deliverable    | `backend/src/main.ts`                                      | Backend build                  | Completed  | Generated via `@nestjs/swagger`                          |
| NFR-01 | React + TypeScript frontend                 | Technology     | `frontend`                                                 | Build/typecheck                | Completed  | React 19.2.7                                             |
| NFR-02 | NestJS + TypeScript backend                 | Technology     | `backend`                                                  | Build                          | Completed  | Nest 11.1.28                                             |
| NFR-03 | Relational DB/PostgreSQL                    | Technology     | Prisma PostgreSQL schema, compose DB                       | Prisma validate + Docker smoke | Completed  | PostgreSQL 16 runtime verified                           |
| NFR-04 | Responsive frontend                         | Non-functional | `App.css`                                                  | Build                          | Completed  | Mobile breakpoints and table scroll                      |
| NFR-05 | Modular maintainable code                   | Non-functional | Modules/services/utils/docs                                | Lint/build                     | Completed  | Controllers stay thin                                    |
| NFR-06 | Frontend unit tests                         | Testing        | `frontend/src/**/*.test.*`                                 | `npm run test`                 | Completed  | 6 tests                                                  |
| NFR-07 | Backend unit tests                          | Testing        | `invoice-calculations.spec.ts`, `invoices.service.spec.ts` | `npm run test`                 | Completed  | 9 backend unit tests total                               |
| NFR-08 | Backend e2e/integration workflow            | Testing        | `backend/test/app.e2e-spec.ts`                             | `npm run test:e2e`             | Completed  | 5 e2e tests, run outside sandbox                         |
| NFR-09 | ValidationPipe class-validator/transformer  | Non-functional | `main.ts`, DTOs                                            | Build/e2e invalid due date     | Completed  | Structured 400 responses                                 |
| NFR-10 | Structured validation errors                | Non-functional | ValidationPipe + filter                                    | E2E invalid due date           | Completed  | Matches requested shape                                  |
| NFR-11 | Global exception filter                     | Non-functional | `HttpExceptionFilter`                                      | E2E 401/400/409                | Completed  | No stack traces                                          |
| NFR-12 | JWT expiration env default 3600             | Non-functional | `AuthModule`, `AuthService`                                | E2E login                      | Completed  | Numeric seconds                                          |
| NFR-13 | Secure `/invoices` with JWT                 | Security       | `InvoicesController` guard                                 | E2E 401                        | Completed  | All invoice endpoints guarded                            |
| NFR-14 | Docker Compose full stack                   | Deliverable    | `docker-compose.yml`                                       | `docker compose up --build -d` | Completed  | Backend/db healthy, frontend running                     |
| NFR-15 | Per-service Dockerfiles                     | Deliverable    | `backend/Dockerfile`, `frontend/Dockerfile`                | Docker build                   | Completed  | Backend/frontend images built                            |
| NFR-16 | Env-based config                            | Security       | `.env.example`, `ConfigModule`, compose env                | Build/config                   | Completed  | No `.env` committed                                      |
| NFR-17 | `.env.example` files                        | Deliverable    | root/backend/frontend `.env.example`                       | File review                    | Completed  | Placeholder values                                       |
| NFR-18 | No real secrets hardcoded                   | Security       | Config/env usage                                           | File review                    | Completed  | Compose now requires env-provided sensitive values       |
| NFR-19 | DB constraints/indexes                      | Database       | Prisma schema/migration SQL                                | Prisma validate                | Completed  | Unique/indexes included                                  |
| NFR-20 | Easy packaging                              | Deliverable    | README, scripts, compose                                   | Build/test/Docker smoke        | Completed  | Single-command stack plus smoke script                   |
| NFR-21 | Consistent API responses/status codes       | API            | Controllers/filter/service exceptions                      | E2E                            | Completed  | 400/401/409 covered                                      |

## Actual technology versions

- Node: `.nvmrc` 20.16.0 locally; Docker Node 20.19-alpine.
- npm: 10.8.1 locally.
- Backend: NestJS 11.1.28, TypeScript 5.9.3, Prisma 6.19.3, Jest 30.4.2.
- Frontend: React 19.2.7, Vite 6.4.3, TypeScript 5.8.3, Vitest 4.1.10, jsdom 26.1.0.
- Database target: PostgreSQL 16.

## Commands run and results

Dependency installation:

- `npx @nestjs/cli@11.0.24 new backend --package-manager npm --skip-git --strict` created backend skeleton; internal install failed silently.
- `npm install` in backend initially hit cache/Node mismatch warnings; resolved by using explicit Node 20 PATH and temp npm cache.
- `npm install` backend dependencies: succeeded, 0 vulnerabilities.
- `npm create vite@6.5.0 frontend -- --template react-ts`: succeeded.
- `npm install` frontend dependencies: succeeded, 0 vulnerabilities.

Formatting:

- `npm --prefix backend run format`: passed.
- `npm --prefix frontend run format`: passed.

Lint:

- `npm --prefix backend run lint`: passed.
- `npm --prefix frontend run lint`: passed.

Type-check/build:

- `npm --prefix backend run build`: passed.
- `npm --prefix frontend run typecheck`: passed.
- `npm --prefix frontend run build`: passed, Vite production bundle generated.

Tests:

- `npm --prefix backend run test`: 3 suites passed, 9 tests passed.
- `npm --prefix backend run test:e2e`: 1 suite passed, 5 tests passed. Required escalation because supertest opens a local listener blocked by sandbox.
- `npm --prefix frontend run test`: 3 files passed, 6 tests passed.

Coverage:

- `npm --prefix backend run test:cov`: passed. Overall statements 34.25%; `InvoicesService` line coverage 89.47%; e2e not included in Jest coverage.
- `npm --prefix frontend run test:coverage`: passed. Overall statements 52.89%.

Database/schema:

- `npm --prefix backend run prisma:generate`: passed.
- `prisma validate` with sample `DATABASE_URL`: passed.
- `docker compose up --build -d`: applied migration `202607190001_init` against a clean PostgreSQL volume.
- `DATABASE_URL=...localhost:5433 npm --prefix backend run migrate:deploy`: passed, no pending migrations.
- `DATABASE_URL=...localhost:5433 npm --prefix backend run seed`: passed, seeded reviewer and 37 invoices idempotently.

Docker:

- `docker compose version`: passed, v2.20.2.
- `docker compose config`: passed.
- `docker compose up --build -d`: passed after Docker Desktop was started, host ports were made configurable, and backend `start:prod` was corrected.
- `docker compose ps`: PostgreSQL and backend healthy; frontend running.

Smoke tests:

- Backend e2e smoke workflow passed: login, unauthorized invoice list, create invoice, list invoice, duplicate conflict, invalid due date.
- `npm run smoke:docker` passed against the Docker stack: auth, protected route, list pagination/sort, search, Overdue filter, detail, create, duplicate conflict, invalid due date, created-invoice lookup.
- Backend restart persistence passed: a Docker-smoke-created invoice remained queryable after `docker compose restart backend`.

## Files created

Important files:

- `requirements.pdf`
- `README.md`
- `.env.example`
- `docker-compose.yml`
- `scripts/smoke-docker.mjs`
- `backend/Dockerfile`
- `backend/.env.example`
- `backend/prisma/schema.prisma`
- `backend/prisma/migrations/202607190001_init/migration.sql`
- `backend/prisma/seed.ts`
- `backend/src/auth/*`
- `backend/src/invoices/*`
- `backend/src/database/*`
- `backend/src/common/*`
- `backend/test/app.e2e-spec.ts`
- `frontend/Dockerfile`
- `frontend/.env.example`
- `frontend/nginx.conf`
- `frontend/src/api/*`
- `frontend/src/auth/*`
- `frontend/src/components/*`
- `frontend/src/pages/*`
- `frontend/src/lib/*`
- `docs/requirement-analysis.md`
- `docs/technical-design.md`
- `docs/completion-report.md`

## Assumptions

- PostgreSQL is selected because it is preferred in the PDF.
- Customer data is embedded on invoices as an invoice-time billing snapshot.
- `Overdue` in Appendix A is treated as response/output guidance; persisted seed status is non-Paid and API derives Overdue.
- New draft invoices default `totalPaid` to 0.
- JWT is stored in `sessionStorage` for SPA simplicity.

## Limitations and risks

- JWT storage uses `sessionStorage`; production should move to HttpOnly secure cookies or an access/refresh token flow.
- Backend coverage percentage remains intentionally modest because e2e and Docker smoke coverage are not merged with unit coverage; critical invoice service and workflow behavior are tested separately.
- Search uses partial `contains`; for large production datasets use trigram/full-text indexes.
- Startup seed in Docker is idempotent and convenient for review, but should become a one-off command in production.

## Production-ready next steps

- Enable CI for lint, tests, build, Prisma migrate, and Docker build.
- Use a secret manager for JWT and database credentials.
- Add rate limiting and auth audit logs.
- Add structured logging/tracing/metrics.
- Add readiness endpoint that checks DB connectivity.
- Add backup/restore and migration rollback strategy.
