import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InvoiceStatus, Prisma } from '@prisma/client';
import { AuthenticatedUser } from '../common/types/authenticated-user';
import { PrismaService } from '../database/prisma.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import {
  InvoiceDetailDto,
  InvoiceListItemDto,
  InvoiceListResponseDto,
} from './dto/invoice-response.dto';
import {
  InvoiceSortBy,
  InvoiceStatusFilter,
  ListInvoicesDto,
  Ordering,
} from './dto/list-invoices.dto';
import { currencySymbolFor } from './utils/currency-symbols';
import {
  assertDueDateOnOrAfterInvoiceDate,
  calculateInvoiceAmounts,
  deriveInvoiceStatus,
  formatDateOnly,
  toDateOnly,
} from './utils/invoice-calculations';

type InvoiceWithItems = Prisma.InvoiceGetPayload<{
  include: { items: true };
}>;

@Injectable()
export class InvoicesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ListInvoicesDto): Promise<InvoiceListResponseDto> {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 10;
    const where = this.buildWhere(query);
    const sortBy = query.sortBy ?? InvoiceSortBy.InvoiceDate;
    const ordering = (query.ordering ?? Ordering.Desc).toLowerCase() as
      'asc' | 'desc';

    const orderBy: Prisma.InvoiceOrderByWithRelationInput = {
      [sortBy]: ordering,
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.invoice.findMany({
        where,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: { items: true },
      }),
      this.prisma.invoice.count({ where }),
    ]);

    return {
      data: data.map((invoice) => this.toListItem(invoice)),
      paging: {
        page,
        pageSize,
        total,
      },
    };
  }

  async detail(id: string): Promise<InvoiceDetailDto> {
    const invoice = await this.prisma.invoice.findUnique({
      where: { invoiceId: id },
      include: { items: true },
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    return this.toDetail(invoice);
  }

  async create(
    dto: CreateInvoiceDto,
    user: AuthenticatedUser,
  ): Promise<InvoiceDetailDto> {
    try {
      assertDueDateOnOrAfterInvoiceDate(dto.invoiceDate, dto.dueDate);
    } catch (error) {
      throw new BadRequestException([(error as Error).message]);
    }

    const existing = await this.prisma.invoice.findUnique({
      where: { invoiceNumber: dto.invoiceNumber },
    });

    if (existing) {
      throw new ConflictException('Invoice number already exists');
    }

    const amounts = calculateInvoiceAmounts({
      quantity: dto.itemQuantity,
      rate: dto.itemRate,
      taxPercent: dto.taxPercent,
      discount: dto.discount,
      totalPaid: 0,
    });

    try {
      const invoice = await this.prisma.$transaction((tx) =>
        tx.invoice.create({
          data: {
            invoiceNumber: dto.invoiceNumber,
            invoiceReference: dto.invoiceReference,
            invoiceDate: toDateOnly(dto.invoiceDate),
            dueDate: toDateOnly(dto.dueDate),
            currency: dto.currency,
            currencySymbol: currencySymbolFor(dto.currency),
            description: dto.description,
            status: InvoiceStatus.Draft,
            invoiceSubTotal: amounts.invoiceSubTotal,
            totalTax: amounts.totalTax,
            taxPercent: dto.taxPercent ?? 10,
            totalDiscount: amounts.totalDiscount,
            totalAmount: amounts.totalAmount,
            totalPaid: amounts.totalPaid,
            balanceAmount: amounts.balanceAmount,
            customerFullname: dto.customerName,
            customerEmail: dto.customerEmail,
            customerMobile: dto.customerMobile,
            customerAddress: dto.customerAddress,
            createdBy: user.id,
            items: {
              create: [
                {
                  name: dto.itemName,
                  quantity: dto.itemQuantity,
                  rate: dto.itemRate,
                },
              ],
            },
          },
          include: { items: true },
        }),
      );

      return this.toDetail(invoice);
    } catch (error) {
      if ((error as { code?: string }).code === 'P2002') {
        throw new ConflictException('Invoice number already exists');
      }

      throw error;
    }
  }

  private buildWhere(query: ListInvoicesDto): Prisma.InvoiceWhereInput {
    const and: Prisma.InvoiceWhereInput[] = [];

    if (query.keyword) {
      and.push({
        OR: [
          {
            invoiceNumber: {
              contains: query.keyword,
              mode: Prisma.QueryMode.insensitive,
            },
          },
          {
            customerFullname: {
              contains: query.keyword,
              mode: Prisma.QueryMode.insensitive,
            },
          },
        ],
      });
    }

    const invoiceDate: Prisma.DateTimeFilter = {};

    if (query.fromDate) {
      invoiceDate.gte = toDateOnly(query.fromDate);
    }

    if (query.toDate) {
      invoiceDate.lte = toDateOnly(query.toDate);
    }

    if (Object.keys(invoiceDate).length > 0) {
      and.push({ invoiceDate });
    }

    if (query.status) {
      and.push(this.statusWhere(query.status));
    }

    return and.length > 0 ? { AND: and } : {};
  }

  private statusWhere(status: InvoiceStatusFilter): Prisma.InvoiceWhereInput {
    const today = toDateOnly(new Date());

    if (status === InvoiceStatusFilter.Overdue) {
      return {
        status: { not: InvoiceStatus.Paid },
        dueDate: { lt: today },
      };
    }

    if (status === InvoiceStatusFilter.Paid) {
      return { status: InvoiceStatus.Paid };
    }

    return {
      status,
      dueDate: { gte: today },
    };
  }

  private toListItem(invoice: InvoiceWithItems): InvoiceListItemDto {
    return {
      invoiceId: invoice.invoiceId,
      invoiceNumber: invoice.invoiceNumber,
      customerName: invoice.customerFullname,
      invoiceDate: formatDateOnly(invoice.invoiceDate),
      dueDate: formatDateOnly(invoice.dueDate),
      currency: invoice.currency,
      currencySymbol: invoice.currencySymbol,
      totalAmount: Number(invoice.totalAmount),
      status: deriveInvoiceStatus(invoice.status, invoice.dueDate),
    };
  }

  private toDetail(invoice: InvoiceWithItems): InvoiceDetailDto {
    return {
      ...this.toListItem(invoice),
      invoiceReference: invoice.invoiceReference,
      description: invoice.description,
      customer: {
        fullname: invoice.customerFullname,
        email: invoice.customerEmail,
        mobileNumber: invoice.customerMobile,
        address: invoice.customerAddress,
      },
      items: invoice.items.map((item) => ({
        id: item.id,
        name: item.name,
        quantity: item.quantity,
        rate: Number(item.rate),
      })),
      invoiceSubTotal: Number(invoice.invoiceSubTotal),
      taxPercent: Number(invoice.taxPercent),
      totalTax: Number(invoice.totalTax),
      totalDiscount: Number(invoice.totalDiscount),
      totalPaid: Number(invoice.totalPaid),
      balanceAmount: Number(invoice.balanceAmount),
      createdAt: invoice.createdAt.toISOString(),
      createdBy: invoice.createdBy,
    };
  }
}
