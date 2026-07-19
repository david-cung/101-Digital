import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

type ErrorResponse = {
  statusCode: number;
  message: string | string[];
  error: string;
};

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      const body = this.normalizeHttpException(statusCode, exceptionResponse);

      response.status(statusCode).json(body);
      return;
    }

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
      error: 'Internal Server Error',
    });
  }

  private normalizeHttpException(
    statusCode: number,
    exceptionResponse: string | object,
  ): ErrorResponse {
    if (typeof exceptionResponse === 'string') {
      return {
        statusCode,
        message: exceptionResponse,
        error: this.errorFromStatus(statusCode),
      };
    }

    const response = exceptionResponse as Partial<ErrorResponse>;

    return {
      statusCode,
      message: response.message ?? this.errorFromStatus(statusCode),
      error: response.error ?? this.errorFromStatus(statusCode),
    };
  }

  private errorFromStatus(statusCode: number) {
    return (
      HttpStatus[statusCode]
        ?.toString()
        .toLowerCase()
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase()) ?? 'Error'
    );
  }
}
