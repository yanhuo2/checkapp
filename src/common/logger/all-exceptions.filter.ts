import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  LoggerService,
} from "@nestjs/common";
import { Request, Response } from "express";

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly logger: LoggerService) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const method = request.method;
    const url = (request as any).originalUrl || request.url;

    const err: any = exception as any;
    const message =
      exception instanceof HttpException
        ? exception.message
        : err?.message || "Internal server error";

    const stack = err?.stack;

    this.logger.error(
      `${method} ${url} ${status} ${message}`,
      stack,
      "Exception",
    );

    response.status(status).json({
      statusCode: status,
      message,
      path: url,
      timestamp: new Date().toISOString(),
    });
  }
}
