import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import request from 'supertest';
import type { Response } from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { PrismaService } from '../src/database/prisma.service';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter';

type StoredInvoice = Record<string, unknown> & {
  invoiceId: string;
  invoiceNumber: string;
  items: Array<Record<string, unknown>>;
  createdAt: Date;
  dueDate: Date;
  invoiceDate: Date;
};

type InvoiceCreateData = Record<string, unknown> & {
  invoiceNumber: string;
  items: {
    create: Array<Record<string, unknown>>;
  };
};

function bodyOf<T>(response: Response): T {
  const body: unknown = response.body;
  return body as T;
}

function createPrismaFake(passwordHash: string): PrismaService {
  const invoices: StoredInvoice[] = [];
  const reviewer = {
    id: 'ad1e0902-1928-4345-b513-60c86c94fc91',
    email: 'reviewer@simpleinvoice.local',
    passwordHash,
    fullname: 'SimpleInvoice Reviewer',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
  };

  const prisma = {
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    $transaction: jest.fn((input: unknown) => {
      if (Array.isArray(input)) {
        return Promise.all(input);
      }

      return (input as (tx: typeof prisma) => unknown)(prisma);
    }),
    user: {
      findUnique: jest.fn(({ where }: { where: { email: string } }) =>
        where.email === reviewer.email ? reviewer : null,
      ),
    },
    invoice: {
      findUnique: jest.fn(
        ({
          where,
        }: {
          where: { invoiceId?: string; invoiceNumber?: string };
        }) =>
          invoices.find(
            (invoice) =>
              invoice.invoiceId === where.invoiceId ||
              invoice.invoiceNumber === where.invoiceNumber,
          ) ?? null,
      ),
      findMany: jest.fn(
        ({ skip = 0, take = 10 }: { skip?: number; take?: number }) =>
          invoices.slice(skip, skip + take),
      ),
      count: jest.fn(() => invoices.length),
      create: jest.fn(({ data }: { data: InvoiceCreateData }) => {
        const created: StoredInvoice = {
          ...data,
          invoiceId: `00000000-0000-4000-8000-${(invoices.length + 1)
            .toString()
            .padStart(12, '0')}`,
          createdAt: new Date('2026-07-19T00:00:00.000Z'),
          items: data.items.create.map(
            (item: Record<string, unknown>, index: number) => ({
              ...item,
              id: `00000000-0000-4000-9000-${(index + 1)
                .toString()
                .padStart(12, '0')}`,
            }),
          ),
        };

        invoices.push(created);
        return created;
      }),
    },
  };

  return prisma as unknown as PrismaService;
}

describe('SimpleInvoice API (e2e)', () => {
  let app: INestApplication;
  let token: string;

  const http = () => request(app.getHttpServer() as App);

  beforeAll(async () => {
    process.env.JWT_SECRET = 'test-secret-for-e2e';
    process.env.JWT_EXPIRES_IN = '3600';

    const passwordHash = await bcrypt.hash('Password123!', 4);
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(createPrismaFake(passwordHash))
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalFilters(new HttpExceptionFilter());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();

    const loginBody = bodyOf<{ accessToken: string }>(
      await http()
        .post('/auth/login')
        .send({
          email: 'reviewer@simpleinvoice.local',
          password: 'Password123!',
        })
        .expect(200),
    );

    token = loginBody.accessToken;
  });

  it('/ (GET)', () => {
    return http().get('/').expect(200).expect('SimpleInvoice API');
  });

  it('rejects invoice list requests without a JWT', () => {
    return http().get('/invoices').expect(401);
  });

  it('creates an invoice and returns it in the invoice list', async () => {
    const payload = {
      customerName: 'Paul',
      customerEmail: 'paul@101digital.io',
      customerAddress: 'Singapore',
      invoiceNumber: 'IV-E2E-001',
      invoiceDate: '2026-07-19',
      dueDate: '2026-08-19',
      currency: 'AUD',
      itemName: 'Honda RC150',
      itemQuantity: 2,
      itemRate: 1000,
      taxPercent: 10,
      discount: 20,
    };

    const createBody = bodyOf<Record<string, unknown>>(
      await http()
        .post('/invoices')
        .set('Authorization', `Bearer ${token}`)
        .send(payload)
        .expect(201),
    );

    expect(createBody).toMatchObject({
      invoiceNumber: 'IV-E2E-001',
      status: 'Draft',
      invoiceSubTotal: 2000,
      totalTax: 200,
      totalDiscount: 20,
      totalAmount: 2180,
      balanceAmount: 2180,
    });

    const listBody = bodyOf<{
      data: Array<Record<string, unknown>>;
      paging: { total: number };
    }>(
      await http()
        .get('/invoices?page=1&pageSize=10')
        .set('Authorization', `Bearer ${token}`)
        .expect(200),
    );

    expect(listBody.data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ invoiceNumber: 'IV-E2E-001' }),
      ]),
    );
    expect(listBody.paging.total).toBe(1);
  });

  it('rejects duplicate invoice numbers', () => {
    return http()
      .post('/invoices')
      .set('Authorization', `Bearer ${token}`)
      .send({
        customerName: 'Paul',
        customerEmail: 'paul@101digital.io',
        invoiceNumber: 'IV-E2E-001',
        invoiceDate: '2026-07-19',
        dueDate: '2026-08-19',
        currency: 'AUD',
        itemName: 'Honda RC150',
        itemQuantity: 1,
        itemRate: 100,
      })
      .expect(409);
  });

  it('rejects due dates before invoice dates', () => {
    return http()
      .post('/invoices')
      .set('Authorization', `Bearer ${token}`)
      .send({
        customerName: 'Paul',
        customerEmail: 'paul@101digital.io',
        invoiceNumber: 'IV-E2E-002',
        invoiceDate: '2026-08-19',
        dueDate: '2026-07-19',
        currency: 'AUD',
        itemName: 'Honda RC150',
        itemQuantity: 1,
        itemRate: 100,
      })
      .expect(400)
      .expect((response) => {
        const body = bodyOf<{ message: string[] }>(response);
        expect(body.message).toContain(
          'dueDate must be on or after invoiceDate',
        );
      });
  });

  afterAll(async () => {
    await app.close();
  });
});
