import { ConflictException, NotFoundException } from '@nestjs/common';
import { InvoiceStatus } from '@prisma/client';
import type { AuthenticatedUser } from '../common/types/authenticated-user';
import {
  InvoiceSortBy,
  InvoiceStatusFilter,
  Ordering,
} from './dto/list-invoices.dto';
import { InvoicesService } from './invoices.service';

const reviewer: AuthenticatedUser = {
  id: 'ad1e0902-1928-4345-b513-60c86c94fc91',
  email: 'reviewer@simpleinvoice.local',
  fullname: 'SimpleInvoice Reviewer',
};

type InvoiceItemRecord = {
  id: string;
  name: string;
  quantity: number;
  rate: number;
};

type InvoiceRecord = {
  invoiceId: string;
  invoiceNumber: string;
  invoiceReference?: string | null;
  invoiceDate: Date;
  dueDate: Date;
  currency: string;
  currencySymbol: string;
  description?: string | null;
  status: InvoiceStatus;
  invoiceSubTotal: number;
  totalTax: number;
  taxPercent: number;
  totalDiscount: number;
  totalAmount: number;
  totalPaid: number;
  balanceAmount: number;
  customerFullname: string;
  customerEmail: string;
  customerMobile?: string | null;
  customerAddress?: string | null;
  createdAt: Date;
  createdBy: string;
  items: InvoiceItemRecord[];
};

type FindManyArgs = {
  where?: { AND?: unknown[] };
  orderBy?: Record<string, string>;
  skip?: number;
  take?: number;
  include?: { items: boolean };
};

type CreateItemInput = {
  name: string;
  quantity: number;
  rate: number;
};

type CreateData = Omit<InvoiceRecord, 'invoiceId' | 'createdAt' | 'items'> & {
  items: { create: CreateItemInput[] };
};

type CreateArgs = {
  data: CreateData;
  include?: { items: boolean };
};

type PrismaMock = {
  $transaction: jest.Mock<unknown, [unknown]>;
  invoice: {
    findMany: jest.Mock<Promise<InvoiceRecord[]>, [FindManyArgs]>;
    count: jest.Mock<Promise<number>, [unknown]>;
    findUnique: jest.Mock<Promise<InvoiceRecord | null>, [unknown]>;
    create: jest.Mock<Promise<InvoiceRecord>, [CreateArgs]>;
  };
};

function invoice(overrides: Partial<InvoiceRecord> = {}): InvoiceRecord {
  return {
    invoiceId: '099ca7da-a290-40fa-93b9-1c43ae7bb887',
    invoiceNumber: 'IV1780488206995',
    invoiceReference: '#5721662',
    invoiceDate: new Date('2026-06-03T00:00:00.000Z'),
    dueDate: new Date('2026-07-03T00:00:00.000Z'),
    currency: 'AUD',
    currencySymbol: 'AU$',
    description: 'Invoice is issued to Kanglee',
    status: InvoiceStatus.Pending,
    invoiceSubTotal: 2000,
    totalTax: 200,
    taxPercent: 10,
    totalDiscount: 20,
    totalAmount: 2180,
    totalPaid: 1451.34,
    balanceAmount: 728.66,
    customerFullname: 'Paul',
    customerEmail: 'paul@101digital.io',
    customerMobile: '947717364111',
    customerAddress: 'Singapore',
    createdAt: new Date('2026-06-03T12:03:26.995Z'),
    createdBy: reviewer.id,
    items: [
      {
        id: 'b1c2d3e4-0000-0000-0000-000000000001',
        name: 'Honda RC150',
        quantity: 2,
        rate: 1000,
      },
    ],
    ...overrides,
  };
}

function createPrismaMock(): PrismaMock {
  const prisma: PrismaMock = {
    $transaction: jest.fn<unknown, [unknown]>((input: unknown) => {
      if (Array.isArray(input)) {
        return Promise.all(input);
      }

      return (input as (tx: typeof prisma) => unknown)(prisma);
    }),
    invoice: {
      findMany: jest.fn<Promise<InvoiceRecord[]>, [FindManyArgs]>(),
      count: jest.fn<Promise<number>, [unknown]>(),
      findUnique: jest.fn<Promise<InvoiceRecord | null>, [unknown]>(),
      create: jest.fn<Promise<InvoiceRecord>, [CreateArgs]>(),
    },
  };

  return prisma;
}

const createPayload = {
  customerName: 'Paul',
  customerEmail: 'paul@101digital.io',
  customerMobile: '947717364111',
  customerAddress: 'Singapore',
  invoiceNumber: 'IV-NEW-001',
  invoiceReference: '#NEW',
  invoiceDate: '2026-07-19',
  dueDate: '2026-08-19',
  currency: 'AUD',
  description: 'New invoice',
  itemName: 'Honda RC150',
  itemQuantity: 2,
  itemRate: 1000,
  taxPercent: 10,
  discount: 20,
};

describe('InvoicesService', () => {
  it('lists invoices with query options and derived overdue status', async () => {
    const prisma = createPrismaMock();
    prisma.invoice.findMany.mockResolvedValue([invoice()]);
    prisma.invoice.count.mockResolvedValue(1);
    const service = new InvoicesService(prisma as never);

    const result = await service.list({
      page: 2,
      pageSize: 5,
      keyword: 'paul',
      status: InvoiceStatusFilter.Overdue,
      sortBy: InvoiceSortBy.TotalAmount,
      ordering: Ordering.Asc,
      fromDate: '2026-06-01',
      toDate: '2026-07-31',
    });

    expect(result).toMatchObject({
      data: [
        {
          invoiceNumber: 'IV1780488206995',
          customerName: 'Paul',
          status: 'Overdue',
          totalAmount: 2180,
        },
      ],
      paging: { page: 2, pageSize: 5, total: 1 },
    });
    expect(prisma.invoice.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        skip: 5,
        take: 5,
        orderBy: { totalAmount: 'asc' },
        include: { items: true },
      }),
    );
    const where = prisma.invoice.findMany.mock.calls[0][0].where;
    const filters = where?.AND ?? [];
    expect(filters).toHaveLength(3);
    expect(JSON.stringify(filters[0])).toContain('invoiceNumber');
    expect(JSON.stringify(filters[0])).toContain('customerFullname');
    expect(JSON.stringify(filters[1])).toContain('invoiceDate');
    expect(JSON.stringify(filters[2])).toContain('dueDate');
    expect(JSON.stringify(filters[2])).toContain('Paid');
  });

  it('throws not found for missing invoice details', async () => {
    const prisma = createPrismaMock();
    prisma.invoice.findUnique.mockResolvedValue(null);
    const service = new InvoicesService(prisma as never);

    await expect(
      service.detail('099ca7da-a290-40fa-93b9-1c43ae7bb887'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('creates draft invoices with backend-calculated totals', async () => {
    const prisma = createPrismaMock();
    prisma.invoice.findUnique.mockResolvedValue(null);
    prisma.invoice.create.mockImplementation(({ data }) =>
      Promise.resolve(
        invoice({
          invoiceId: '00000000-0000-4000-8000-000000000001',
          invoiceNumber: data.invoiceNumber,
          invoiceReference: data.invoiceReference,
          invoiceDate: data.invoiceDate,
          dueDate: data.dueDate,
          currency: data.currency,
          currencySymbol: data.currencySymbol,
          description: data.description,
          status: data.status,
          invoiceSubTotal: data.invoiceSubTotal,
          totalTax: data.totalTax,
          taxPercent: data.taxPercent,
          totalDiscount: data.totalDiscount,
          totalAmount: data.totalAmount,
          totalPaid: data.totalPaid,
          balanceAmount: data.balanceAmount,
          customerFullname: data.customerFullname,
          customerEmail: data.customerEmail,
          customerMobile: data.customerMobile,
          customerAddress: data.customerAddress,
          createdBy: data.createdBy,
          createdAt: new Date('2026-07-19T00:00:00.000Z'),
          items: data.items.create.map(
            (item: CreateItemInput, index: number) => ({
              ...item,
              id: `00000000-0000-4000-9000-${(index + 1)
                .toString()
                .padStart(12, '0')}`,
            }),
          ),
        }),
      ),
    );
    const service = new InvoicesService(prisma as never);

    const result = await service.create(createPayload, reviewer);

    const createArgs = prisma.invoice.create.mock.calls[0][0];
    expect(createArgs.data).toMatchObject({
      status: InvoiceStatus.Draft,
      invoiceSubTotal: 2000,
      totalTax: 200,
      totalDiscount: 20,
      totalAmount: 2180,
      balanceAmount: 2180,
    });
    expect(result).toMatchObject({
      invoiceNumber: 'IV-NEW-001',
      status: InvoiceStatus.Draft,
      totalAmount: 2180,
      balanceAmount: 2180,
    });
  });

  it('rejects duplicate invoice numbers before create', async () => {
    const prisma = createPrismaMock();
    prisma.invoice.findUnique.mockResolvedValue(invoice());
    const service = new InvoicesService(prisma as never);

    await expect(
      service.create(createPayload, reviewer),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(prisma.invoice.create).not.toHaveBeenCalled();
  });

  it('maps database unique conflicts to HTTP conflicts', async () => {
    const prisma = createPrismaMock();
    prisma.invoice.findUnique.mockResolvedValue(null);
    prisma.invoice.create.mockRejectedValue({ code: 'P2002' });
    const service = new InvoicesService(prisma as never);

    await expect(
      service.create(createPayload, reviewer),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
