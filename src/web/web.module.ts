import { Module } from "@nestjs/common";
import { WebController } from "./web.controller";
import { WebService } from "./web.service";
import { SystemConfigModule } from "../system-config/system-config.module";

@Module({
  imports: [SystemConfigModule],
  controllers: [WebController],
  providers: [WebService],
  exports: [WebService], // Export WebService
})
export class WebModule {}
