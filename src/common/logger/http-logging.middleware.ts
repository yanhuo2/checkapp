import { Inject, Injectable, LoggerService, NestMiddleware } from "@nestjs/common";
import { Request, Response, NextFunction } from "express";
import { WINSTON_MODULE_NEST_PROVIDER } from "nest-winston";

@Injectable()
export class HttpLoggingMiddleware implements NestMiddleware {
  constructor(
    @Inject(WINSTON_MODULE_NEST_PROVIDER)
    private readonly logger: LoggerService,
  ) {}

  use(req: Request, res: Response, next: NextFunction) {
    const start = Date.now();

    res.on("finish", () => {
      const durationMs = Date.now() - start;
      const statusCode = res.statusCode;

      const method = req.method;
      const originalUrl = (req as any).originalUrl || req.url;
      const ip = req.ip;
      const userAgent = req.get("user-agent");

      const msg = `${method} ${originalUrl} ${statusCode} ${durationMs}ms`;
      const meta = {
        ip,
        userAgent,
        statusCode,
        durationMs,
      };

      if (statusCode >= 500) {
        this.logger.error(msg, JSON.stringify(meta), "HTTP");
        return;
      }

      if (statusCode >= 400) {
        this.logger.warn(msg + ` ${JSON.stringify(meta)}`, "HTTP");
        return;
      }

      this.logger.log(msg + ` ${JSON.stringify(meta)}`, "HTTP");
    });

    next();
  }
}
