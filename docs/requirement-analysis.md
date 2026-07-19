# Requirement Analysis - SimpleInvoice

Source: `requirements.pdf`, Full Stack Project Web Engineer Assessment v2.3.1, 15 pages.

PDF inspection notes:

- Text, tables, appendix, deliverables, assessment criteria, and API tables were extracted from all 15 pages.
- Each page contains one repeated 302x59 image object used as a page header/logo. No business requirement was found exclusively inside an image.

## Muc tieu bai toan

SimpleInvoice is a full-stack invoice management web application for authenticated users. The system must let reviewers log in, list invoices, inspect invoice detail, and create new draft invoices.

Nguoi dung chinh:

- Reviewer or internal user who needs to authenticate and manage invoice records.
- Technical reviewer evaluating architecture, correctness, tests, documentation, Docker setup, and code quality.

Ket qua dau ra mong muon:

- A runnable ReactJS frontend.
- A runnable NestJS REST API.
- A relational PostgreSQL database with migrations and seed data.
- JWT-protected invoice APIs.
- Swagger/OpenAPI documentation at `/api/docs`.
- Docker Compose startup for frontend, backend, and database.

## Yeu cau chuc nang

FR-01: Provide a login screen with email and password inputs. Source: PDF p3 section 2.1.1.

FR-02: Validate authentication inputs on both client and server. Source: PDF p3 section 2.1.1.

FR-03: Issue a JWT after successful authentication. Source: PDF p3 section 2.1.1.

FR-04: Store the token securely on the client for subsequent API requests. Source: PDF p3 section 2.1.1.

FR-05: Protect application routes and redirect unauthenticated users to login. Source: PDF p3 section 2.1.1.

FR-06: After login, show the Invoice List as the default home screen. Source: PDF p3 section 2.1.2.

FR-07: Display invoice number, customer name, invoice date, due date, total amount, and status in the list. Source: PDF p3-p4 section 2.1.2.

FR-08: Search invoices by invoice number or customer name with case-insensitive partial matching. Source: PDF p3-p4 section 2.1.2.

FR-09: Filter invoices by Draft, Pending, Paid, or Overdue status. Source: PDF p3-p4 section 2.1.2.

FR-10: Sort invoices by invoiceDate, dueDate, or totalAmount in ascending or descending order. Source: PDF p4 section 2.1.2.

FR-11: Implement server-side pagination with configurable page size. Source: PDF p4 section 2.1.2.

FR-12: Navigate from an invoice list row to an invoice detail screen. Source: PDF p4 section 2.1.3.

FR-13: Detail screen displays invoice information, customer information, line items, subtotal, tax, discount, total, balance, and status. Source: PDF p4-p5 section 2.1.3.

FR-14: Provide a create-invoice screen/form. Source: PDF p5 section 2.1.4.

FR-15: Implement exactly one invoice line item for this assessment while keeping the model extensible for multiple items later. Source: PDF p5 section 2.1.4.

FR-16: New invoices must be created with status Draft. Source: PDF p5 and p7 sections 2.1.4, 2.3.2.

FR-17: Invoice number is user-provided and unique. Source: PDF p5 and p7 sections 2.1.4, 2.3.2.

FR-18: Backend calculates total amount; frontend must not be the source of truth. Source: PDF p5 and p7 sections 2.1.4, 2.3.2.

FR-19: Backend exposes `POST /auth/login`. Source: PDF p6 section 2.3.1.

FR-20: Backend exposes protected `GET /auth/me`. Source: PDF p6 section 2.3.1.

FR-21: Backend exposes protected `GET /invoices` with search, filter, sort, pagination, and date range filters. Source: PDF p6-p7 section 2.3.1.

FR-22: Backend exposes protected `GET /invoices/:id`. Source: PDF p6 section 2.3.1.

FR-23: Backend exposes protected `POST /invoices`. Source: PDF p6 section 2.3.1.

FR-24: Provide seed data using Appendix A as the foundation and generate approximately 20-50 additional varied invoice records. Source: PDF p8 and p14-p15 sections 2.3.4, Appendix A.

FR-25: Seed at least one default reviewer user and document credentials in README. Source: PDF p8 section 2.3.3.

FR-26: Seed script must run with `npm run seed`. Source: PDF p8 section 2.3.4.

FR-27: Generate Swagger/OpenAPI docs using `@nestjs/swagger`; Swagger UI must be available at `/api/docs`. Source: PDF p9 section 2.3.8.

## Yeu cau phi chuc nang

NFR-01: Frontend must use ReactJS with TypeScript. Source: PDF p2, p6 sections 1.2, 2.2.

NFR-02: Backend must use NestJS with TypeScript and expose REST APIs. Source: PDF p2, p6 sections 1.2, 2.3.

NFR-03: Use a relational database; PostgreSQL is the preferred database. Source: PDF p6 section 2.3.

NFR-04: Frontend must be responsive for mobile and desktop. Source: PDF p6 section 2.2.

NFR-05: Codebase must be clean, maintainable, modular, and adequately documented. Source: PDF p6, p10, p13 sections 2.2, 2.3, 2.4, 4.1.

NFR-06: Frontend unit testing is mandatory for critical flows/components. Source: PDF p6 section 2.2.

NFR-07: Backend unit testing is mandatory for core business logic. Source: PDF p8-p9 section 2.3.7.

NFR-08: At least one backend integration or e2e test must cover a complete key workflow. Source: PDF p9 section 2.3.7.

NFR-09: Use `class-validator` and `class-transformer` through NestJS `ValidationPipe` on all endpoints. Source: PDF p8 section 2.3.5.

NFR-10: Return clear structured validation errors. Source: PDF p8 section 2.3.5.

NFR-11: Implement a global exception filter returning consistent error responses. Source: PDF p8 section 2.3.6.

NFR-12: JWT token expiration must be configurable through environment variables, defaulting to 3600 seconds. Source: PDF p7 section 2.3.3.

NFR-13: All `/invoices` endpoints must be secured with JWT auth guard. Source: PDF p7 section 2.3.3.

NFR-14: Docker Compose must start frontend, backend, and database with one command. Source: PDF p10 section 2.4.2.

NFR-15: Each service must have its own Dockerfile. Source: PDF p10 section 2.4.2.

NFR-16: Environment-specific settings must come from `.env` files and environment variables. Source: PDF p10 section 2.4.3.

NFR-17: Provide `.env.example` files without real secrets. Source: PDF p10 section 2.4.3.

NFR-18: Do not hard-code secrets, credentials, or sensitive configuration. Source: PDF p10 section 2.4.3.

NFR-19: Database schema must include appropriate constraints and indexes. Source: PDF p13 section 4.1.

NFR-20: Project packaging must be easy to clone, run, and review. Source: PDF p13 section 4.1.

NFR-21: API responses must use appropriate status codes and consistent shapes. Source: PDF p13 section 4.1.

## Business rules

BR-01: `subTotal = quantity * rate`. Source: PDF p7 section 2.3.2.

BR-02: `taxAmount = subTotal * (taxPercent / 100)`. Source: PDF p7 section 2.3.2.

BR-03: `totalAmount = subTotal + taxAmount - discount`. Source: PDF p7 section 2.3.2.

BR-04: `balanceAmount = totalAmount - totalPaid`. Source: PDF p7 section 2.3.2.

BR-05: Invoice numbers must be unique and enforced at the database level. Source: PDF p7 section 2.3.2.

BR-06: Due date must be on or after invoice date and validated server-side. Source: PDF p5, p7 sections 2.1.4, 2.3.2.

BR-07: New invoices are always persisted as Draft. Source: PDF p5, p7 sections 2.1.4, 2.3.2.

BR-08: Overdue is derived at read time and never persisted. Source: PDF p7 section 2.3.2.

BR-09: If persisted status is not Paid and dueDate is before today, API returns status Overdue. Source: PDF p7 section 2.3.2.

BR-10: Database stores only Draft, Pending, or Paid. Source: PDF p7 and p15 sections 2.3.2, Appendix A.

BR-11: Tax percentage must be non-negative and default to 10. Source: PDF p5 section 2.1.4.

BR-12: Discount must be non-negative and default to 0. Source: PDF p5 section 2.1.4.

BR-13: Item quantity must be a positive integer. Source: PDF p5 section 2.1.4.

BR-14: Item rate must be a positive number. Source: PDF p5 section 2.1.4.

## Cong nghe bat buoc va da chon

| Thanh phan           | Cong nghe yeu cau                                      |                                           Phien ban | Bat buoc/Tuy chon                          | Nguon trong PDF                |
| -------------------- | ------------------------------------------------------ | --------------------------------------------------: | ------------------------------------------ | ------------------------------ |
| Programming language | TypeScript                                             |                       Backend 5.9.3, frontend 5.8.3 | Bat buoc                                   | p6 sections 2.2, 2.3           |
| Runtime              | Node.js                                                |    Local `.nvmrc` 20.16.0, Docker Node 20.19-alpine | Tuy chon implementation                    | Compatibility check            |
| Backend framework    | NestJS                                                 |                      11.1.28 using Nest CLI 11.0.24 | Bat buoc                                   | p2, p6 sections 1.2, 2.3       |
| Frontend framework   | ReactJS                                                |                                              19.2.7 | Bat buoc                                   | p2, p6 sections 1.2, 2.2       |
| Database             | Relational DB; PostgreSQL preferred                    |                          PostgreSQL 16 Docker image | Preferred/selected                         | p6 section 2.3                 |
| ORM/Data access      | Not specified                                          |                                       Prisma 6.19.3 | Tuy chon implementation                    | p11-p12 data model             |
| Build tool           | Not specified                                          | Vite 6.4.3 for frontend, Nest CLI build for backend | Tuy chon implementation                    | p6, p10                        |
| Package manager      | npm                                                    |                                    npm 10.8.1 local | Tuy chon implementation                    | p8 seed command references npm |
| Testing framework    | Unit tests mandatory; backend e2e/integration required |        Jest 30.4.2, Vitest 4.1.10 + Testing Library | Bat buoc behavior, implementation selected | p6, p8-p9                      |
| API docs             | Swagger/OpenAPI via `@nestjs/swagger`                  |                                              11.4.6 | Bat buoc                                   | p9 section 2.3.8               |
| Validation           | `class-validator` + `class-transformer` ValidationPipe |                      Latest compatible with Nest 11 | Bat buoc                                   | p8 section 2.3.5               |
| Container            | Docker Compose and per-service Dockerfiles             |                   Docker 24.0.5 local, Compose spec | Bat buoc                                   | p10 section 2.4.2              |
| Khac                 | JWT, bcrypt password hashing                           |                          Latest compatible packages | Bat buoc behavior                          | p3, p7                         |

## Kiem tra tinh tuong thich cong nghe

- `node --version` returned `v20.16.0`; `npm --version` returned `10.8.1` at the workspace root.
- Latest Vite 8.1.5 requires Node `^20.19.0 || >=22.12.0`, so it is not compatible with local Node 20.16.0.
- Vite 7.x also requires Node `^20.19.0 || >=22.12.0`, so it is not compatible with local Node 20.16.0.
- Vite 6.4.x supports Node `^18.0.0 || ^20.0.0 || >=22.0.0`, so it is selected.
- Latest Prisma 7.8.0 requires Node `^20.19 || ^22.12 || >=24.0`; it is not compatible with local Node 20.16.0.
- Prisma 6.19.x supports Node `>=18.18`, so it is selected.
- NestJS 11.1.x and Nest CLI 11.0.x support Node 20.16.0.
- `@vitejs/plugin-react` 6.x/5.x require Node 20.19+, so `@vitejs/plugin-react` 4.7.x is selected for Vite 6 compatibility.
- TypeScript 7.0.2 exists on npm, but the official Nest/Vite generators produced and verified stable TypeScript 5.x toolchains. The implemented project keeps those compatible generated versions instead of forcing TypeScript 7 across the stack.

## Input va output

Authentication input:

- `POST /auth/login`
- Request: `{ "email": "reviewer@example.com", "password": "password" }`
- Validations: email is required and valid; password is required and non-empty.
- Response: JWT access token, expiration in seconds, and user profile.

Authenticated user output:

- `GET /auth/me`
- Response: current user profile without password hash.

Invoice list input:

- `GET /invoices`
- Query params: `page`, `pageSize`, `sortBy`, `ordering`, `status`, `keyword`, `fromDate`, `toDate`.
- `page` starts at 1; `pageSize` is configurable.
- `sortBy` is `invoiceDate`, `dueDate`, or `totalAmount`.
- `ordering` is `ASC` or `DESC`.
- `status` accepts `Draft`, `Pending`, `Paid`, or `Overdue`.
- `keyword` searches invoice number or customer name case-insensitively using partial matching.
- Date filters use `YYYY-MM-DD`.

Invoice list output:

```json
{
  "data": [],
  "paging": {
    "page": 1,
    "pageSize": 10,
    "total": 100
  }
}
```

Invoice detail output:

- Invoice fields, embedded customer fields, invoice items, subtotal, tax, discount, total, balance, and derived status.

Create invoice input:

- Customer name: required, non-empty string.
- Customer email: required, valid email.
- Customer mobile: optional.
- Customer address: optional.
- Invoice number: required, unique.
- Invoice date: required, valid date.
- Due date: required, must be on or after invoice date.
- Currency: required ISO-style code such as AUD, USD, GBP.
- Item name: required.
- Item quantity: required positive integer.
- Item rate: required positive number.
- Tax percent: optional non-negative number, default 10.
- Discount: optional non-negative number, default 0.

Create invoice output:

- Created invoice detail with backend-calculated amounts and Draft status.
- On frontend success: success notification and redirect to Invoice List.

Error output:

```json
{
  "statusCode": 400,
  "message": ["dueDate must be on or after invoiceDate"],
  "error": "Bad Request"
}
```

## Tieu chi nghiem thu

AC-01: User can log in with seeded reviewer credentials and receives a JWT.

AC-02: Unauthenticated frontend navigation to protected routes redirects to `/login`.

AC-03: API calls to `/invoices` without JWT return unauthorized.

AC-04: After login, the user lands on the invoice list.

AC-05: Invoice list shows required columns.

AC-06: Search by partial invoice number returns matching invoices regardless of case.

AC-07: Search by partial customer name returns matching invoices regardless of case.

AC-08: Filtering by Draft, Pending, Paid, and Overdue returns correct statuses, with Overdue derived at read time.

AC-09: Sorting by invoiceDate, dueDate, and totalAmount works in both directions.

AC-10: Pagination is server-side and returns the documented `paging` object.

AC-11: Selecting an invoice shows complete invoice detail.

AC-12: Create invoice validates required fields and date rules on client and server.

AC-13: Create invoice rejects duplicate invoice numbers with conflict status.

AC-14: Create invoice persists Draft status and calculated amounts from the backend.

AC-15: Swagger UI is available at `/api/docs`.

AC-16: `npm run seed` creates the reviewer user and enough invoice data.

AC-17: Docker Compose can start frontend, backend, and PostgreSQL.

AC-18: Backend tests cover calculation, overdue derivation, due-date validation, uniqueness conflict, and one create/list workflow.

AC-19: Frontend tests cover critical UI behavior.

AC-20: README documents setup, default credentials, seed command, assumptions, limitations, and ports.

## Diem chua ro va gia dinh

UA-01: PostgreSQL is recommended, not strictly worded as mandatory.

- Cac cach hieu: Any relational DB is acceptable; PostgreSQL is preferred.
- Lua chon: Use PostgreSQL.
- Ly do: Satisfies recommendation and enterprise review expectations.
- Anh huong: Requires Docker database service and Prisma PostgreSQL datasource.
- De de thay doi: Data access is isolated through Prisma service/repository-style invoice service methods.

UA-02: Customer storage can be embedded in Invoice or separate table.

- Cac cach hieu: Store as invoice columns or normalize into a customer table.
- Lua chon: Store customer fields embedded on the invoice table.
- Ly do: PDF explicitly permits embedding and each invoice captures billing snapshot data.
- Anh huong: Simpler create/detail/list flows and immutable customer snapshot behavior.
- De de thay doi: DTOs and response mapping keep API independent from physical storage.

UA-03: `totalPaid` is listed in the data model but not required in the create-invoice form.

- Cac cach hieu: Accept totalPaid on create; or default it to 0 for new draft invoices.
- Lua chon: Default `totalPaid` to 0 for newly created invoices.
- Ly do: Draft invoices are newly created and payment capture is not in functional scope.
- Anh huong: `balanceAmount` equals `totalAmount` for new invoices.
- De de thay doi: Calculation function accepts `totalPaid` as an input.

UA-04: Currency symbol is listed in the data model but not in create-form validation fields.

- Cac cach hieu: User supplies symbol; backend derives symbol from currency.
- Lua chon: Backend derives a known symbol for common currencies and falls back to currency code.
- Ly do: Avoids trusting a display-only client field and keeps create form aligned with PDF.
- Anh huong: API responses include `currencySymbol`.
- De de thay doi: Currency metadata can be replaced with a table or library later.

UA-05: Token client-side storage says "securely store" but does not mandate cookie vs local/session storage.

- Cac cach hieu: HttpOnly cookie, memory storage, or browser storage.
- Lua chon: Store access token in `sessionStorage`.
- Ly do: Keeps SPA implementation simple without requiring backend cookie/CSRF flow; token expires and is not persisted across browser restarts.
- Anh huong: XSS would expose token, so frontend avoids unsafe HTML rendering and documents production hardening.
- De de thay doi: API client is centralized so it can move to HttpOnly cookie auth later.

UA-06: No minimum coverage threshold is specified.

- Cac cach hieu: Configure arbitrary coverage; or run coverage without enforcing a threshold.
- Lua chon: Provide meaningful tests and coverage command without a forced threshold.
- Ly do: PDF asks not to chase coverage with low-value tests.
- Anh huong: Completion report records actual executed test/coverage command results.
- De de thay doi: Coverage thresholds can be added in Jest/Vitest config.

UA-07: Appendix A example contains `status: "Overdue"` although PDF says Overdue is never persisted.

- Cac cach hieu: Seed Overdue literally from appendix; or use appendix as output-shape guidance and persist Pending/Draft/Paid only.
- Lua chon: Persist a non-Paid status with a past due date so API derives Overdue.
- Ly do: Explicit business rule says Overdue is never stored.
- Anh huong: Seed transforms the sample to comply with persistence rule.
- De de thay doi: Status derivation remains centralized.
