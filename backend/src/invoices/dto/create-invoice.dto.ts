import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsEmail,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Matches,
  Min,
  MinLength,
} from 'class-validator';

const trim = ({ value }: { value?: string }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateInvoiceDto {
  @ApiProperty({ example: 'Paul' })
  @Transform(trim)
  @IsString()
  @MinLength(1)
  customerName!: string;

  @ApiProperty({ example: 'paul@101digital.io' })
  @Transform(({ value }: { value: string }) => value?.trim().toLowerCase())
  @IsEmail()
  customerEmail!: string;

  @ApiPropertyOptional({ example: '947717364111' })
  @Transform(trim)
  @IsOptional()
  @IsString()
  customerMobile?: string;

  @ApiPropertyOptional({ example: 'Singapore' })
  @Transform(trim)
  @IsOptional()
  @IsString()
  customerAddress?: string;

  @ApiProperty({ example: 'IV1780488206995' })
  @Transform(trim)
  @IsString()
  @MinLength(1)
  invoiceNumber!: string;

  @ApiPropertyOptional({ example: '#5721662' })
  @Transform(trim)
  @IsOptional()
  @IsString()
  invoiceReference?: string;

  @ApiProperty({ example: '2026-06-03' })
  @IsDateString()
  invoiceDate!: string;

  @ApiProperty({ example: '2026-07-03' })
  @IsDateString()
  dueDate!: string;

  @ApiProperty({ example: 'AUD' })
  @Transform(({ value }: { value: string }) => value?.trim().toUpperCase())
  @IsString()
  @Matches(/^[A-Z]{3}$/, { message: 'currency must be a 3-letter ISO code' })
  currency!: string;

  @ApiPropertyOptional({ example: 'Invoice is issued to Kanglee' })
  @Transform(trim)
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'Honda RC150' })
  @Transform(trim)
  @IsString()
  @MinLength(1)
  itemName!: string;

  @ApiProperty({ example: 2 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  itemQuantity!: number;

  @ApiProperty({ example: 1000 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  itemRate!: number;

  @ApiPropertyOptional({ example: 10, default: 10 })
  @Type(() => Number)
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  taxPercent?: number;

  @ApiPropertyOptional({ example: 20, default: 0 })
  @Type(() => Number)
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  discount?: number;
}
