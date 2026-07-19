import 'dotenv/config';
import { PrismaClient, InvoiceStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { calculateInvoiceAmounts } from '../src/invoices/utils/invoice-calculations';
import { currencySymbolFor } from '../src/invoices/utils/currency-symbols';

const prisma = new PrismaClient();

const reviewerId = 'ad1e0902-1928-4345-b513-60c86c94fc91';

type SeedInvoice = {
  invoiceId: string;
  invoiceNumber: string;
  invoiceReference?: string;
  invoiceDate: string;
  dueDate: string;
  currency: string;
  description?: string;
  status: InvoiceStatus;
  totalPaid: number;
  customer: {
    fullname: string;
    email: string;
    mobileNumber?: string;
    address?: string;
  };
  item: {
    id: string;
    name: string;
    quantity: number;
    rate: number;
  };
  taxPercent: number;
  discount: number;
  createdAt: string;
};

function uuidFromIndex(index: number) {
  return `00000000-0000-4000-8000-${index.toString().padStart(12, '0')}`;
}

function dateFromOffset(start: Date, offsetDays: number) {
  const date = new Date(start);
  date.setUTCDate(date.getUTCDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

function buildGeneratedInvoices(): SeedInvoice[] {
  const names = [
    'Avery Lee',
    'Mina Patel',
    'Noah Smith',
    'Lina Chen',
    'Owen Walker',
    'Sara Nguyen',
    'Elena Garcia',
    'Kai Tan',
    'Emma Wilson',
    'Raj Kumar',
    'Nora Brown',
    'Daniel Lim',
  ];
  const items = [
    'Consulting Package',
    'Cloud Hosting',
    'Support Retainer',
    'Design Sprint',
    'API Integration',
    'Data Migration',
  ];
  const currencies = ['AUD', 'USD', 'GBP', 'SGD'];
  const statuses = [
    InvoiceStatus.Draft,
    InvoiceStatus.Pending,
    InvoiceStatus.Paid,
  ];
  const start = new Date(Date.UTC(2026, 4, 15));

  return Array.from({ length: 36 }, (_, index) => {
    const customerName = names[index % names.length];
    const quantity = (index % 5) + 1;
    const rate = 120 + (index % 9) * 85;
    const invoiceDate = dateFromOffset(start, index * 3);
    const dueDate = dateFromOffset(start, index * 3 + ((index % 7) - 2) * 5);
    const status = statuses[index % statuses.length];
    const paid = status === InvoiceStatus.Paid ? quantity * rate : 0;

    return {
      invoiceId: uuidFromIndex(index + 100),
      invoiceNumber: `IV-SI-${(index + 1).toString().padStart(4, '0')}`,
      invoiceReference: `#SI-${(7000 + index).toString()}`,
      invoiceDate,
      dueDate,
      currency: currencies[index % currencies.length],
      description: `${items[index % items.length]} for ${customerName}`,
      status,
      totalPaid: paid,
      customer: {
        fullname: customerName,
        email: `${customerName.toLowerCase().replace(/\s+/g, '.')}@example.com`,
        mobileNumber: index % 3 === 0 ? `+65${90000000 + index}` : undefined,
        address: ['Singapore', 'Sydney', 'London', 'Remote'][index % 4],
      },
      item: {
        id: uuidFromIndex(index + 500),
        name: items[index % items.length],
        quantity,
        rate,
      },
      taxPercent: index % 4 === 0 ? 8 : 10,
      discount: index % 5 === 0 ? 25 : 0,
      createdAt: `${invoiceDate}T09:00:00.000Z`,
    };
  });
}

const appendixInvoice: SeedInvoice = {
  createdAt: '2026-06-03T12:03:26.995Z',
  currency: 'AUD',
  customer: {
    fullname: 'Paul',
    address: 'Singapore',
    email: 'paul@101digital.io',
    mobileNumber: '947717364111',
  },
  description: 'Invoice is issued to Kanglee',
  dueDate: '2026-07-03',
  invoiceDate: '2026-06-03',
  invoiceId: '099ca7da-a290-40fa-93b9-1c43ae7bb887',
  invoiceNumber: 'IV1780488206995',
  invoiceReference: '#5721662',
  status: InvoiceStatus.Pending,
  totalPaid: 1451.34,
  taxPercent: 10,
  discount: 20,
  item: {
    id: 'b1c2d3e4-0000-0000-0000-000000000001',
    name: 'Honda RC150',
    quantity: 2,
    rate: 1000,
  },
};

async function seedInvoice(invoice: SeedInvoice) {
  const amounts = calculateInvoiceAmounts({
    quantity: invoice.item.quantity,
    rate: invoice.item.rate,
    taxPercent: invoice.taxPercent,
    discount: invoice.discount,
    totalPaid: invoice.totalPaid,
  });

  const invoiceData = {
    invoiceNumber: invoice.invoiceNumber,
    invoiceReference: invoice.invoiceReference,
    invoiceDate: new Date(`${invoice.invoiceDate}T00:00:00.000Z`),
    dueDate: new Date(`${invoice.dueDate}T00:00:00.000Z`),
    currency: invoice.currency,
    currencySymbol: currencySymbolFor(invoice.currency),
    description: invoice.description,
    status: invoice.status,
    invoiceSubTotal: amounts.invoiceSubTotal,
    totalTax: amounts.totalTax,
    taxPercent: invoice.taxPercent,
    totalDiscount: amounts.totalDiscount,
    totalAmount: amounts.totalAmount,
    totalPaid: amounts.totalPaid,
    balanceAmount: amounts.balanceAmount,
    customerFullname: invoice.customer.fullname,
    customerEmail: invoice.customer.email,
    customerMobile: invoice.customer.mobileNumber,
    customerAddress: invoice.customer.address,
    createdAt: new Date(invoice.createdAt),
    createdBy: reviewerId,
  };

  const itemData = {
    id: invoice.item.id,
    name: invoice.item.name,
    quantity: invoice.item.quantity,
    rate: invoice.item.rate,
  };

  await prisma.invoice.upsert({
    where: { invoiceId: invoice.invoiceId },
    update: {
      ...invoiceData,
      items: {
        deleteMany: {},
        create: [itemData],
      },
    },
    create: {
      invoiceId: invoice.invoiceId,
      ...invoiceData,
      items: {
        create: [itemData],
      },
    },
  });
}

async function main() {
  const reviewerEmail =
    process.env.SEED_REVIEWER_EMAIL ?? 'reviewer@simpleinvoice.local';
  const reviewerPassword = process.env.SEED_REVIEWER_PASSWORD ?? 'Password123!';
  const reviewerName =
    process.env.SEED_REVIEWER_NAME ?? 'SimpleInvoice Reviewer';
  const passwordHash = await bcrypt.hash(reviewerPassword, 12);

  await prisma.user.upsert({
    where: { id: reviewerId },
    update: {
      email: reviewerEmail,
      passwordHash,
      fullname: reviewerName,
    },
    create: {
      id: reviewerId,
      email: reviewerEmail,
      passwordHash,
      fullname: reviewerName,
    },
  });

  const invoices = [appendixInvoice, ...buildGeneratedInvoices()];

  for (const invoice of invoices) {
    await seedInvoice(invoice);
  }

  console.log(
    `Seeded reviewer ${reviewerEmail} and upserted ${invoices.length} invoices without deleting non-seed data.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
