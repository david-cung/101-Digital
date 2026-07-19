import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export enum InvoiceSortBy {
  InvoiceDate = 'invoiceDate',
  DueDate = 'dueDate',
  TotalAmount = 'totalAmount',
}

export enum Ordering {
  Asc = 'ASC',
  Desc = 'DESC',
}

export enum InvoiceStatusFilter {
  Draft = 'Draft',
  Pending = 'Pending',
  Paid = 'Paid',
  Overdue = 'Overdue',
}

const emptyToUndefined = ({ value }: { value?: string }) =>
  value === '' ? undefined : value;

export class ListInvoicesDto {
  @ApiPropertyOptional({ example: 1, default: 1 })
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ example: 10, default: 10 })
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number = 10;

  @ApiPropertyOptional({ enum: InvoiceSortBy })
  @IsOptional()
  @IsEnum(InvoiceSortBy)
  sortBy?: InvoiceSortBy = InvoiceSortBy.InvoiceDate;

  @ApiPropertyOptional({ enum: Ordering })
  @IsOptional()
  @IsEnum(Ordering)
  ordering?: Ordering = Ordering.Desc;

  @ApiPropertyOptional({ enum: InvoiceStatusFilter })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsEnum(InvoiceStatusFilter)
  status?: InvoiceStatusFilter;

  @ApiPropertyOptional({ example: 'paul' })
  @Transform(({ value }: { value?: string }) =>
    typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined,
  )
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiPropertyOptional({ example: '2026-06-01' })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsDateString()
  fromDate?: string;

  @ApiPropertyOptional({ example: '2026-07-31' })
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsDateString()
  toDate?: string;
}
