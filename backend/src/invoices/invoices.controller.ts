import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../common/types/authenticated-user';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import {
  InvoiceDetailDto,
  InvoiceListResponseDto,
} from './dto/invoice-response.dto';
import { ListInvoicesDto } from './dto/list-invoices.dto';
import { InvoicesService } from './invoices.service';

@ApiTags('invoices')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Missing or invalid JWT' })
@UseGuards(JwtAuthGuard)
@Controller('invoices')
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Get()
  @ApiOkResponse({ type: InvoiceListResponseDto })
  list(@Query() query: ListInvoicesDto): Promise<InvoiceListResponseDto> {
    return this.invoicesService.list(query);
  }

  @Get(':id')
  @ApiOkResponse({ type: InvoiceDetailDto })
  detail(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<InvoiceDetailDto> {
    return this.invoicesService.detail(id);
  }

  @Post()
  @ApiCreatedResponse({ type: InvoiceDetailDto })
  create(
    @Body() dto: CreateInvoiceDto,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<InvoiceDetailDto> {
    return this.invoicesService.create(dto, user);
  }
}
