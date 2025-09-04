import { PartialType } from "@nestjs/swagger";
import { CreateTelRecordDto } from "./create-tel-record.dto";

export class UpdateTelRecordDto extends PartialType(CreateTelRecordDto) {}
