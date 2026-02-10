import { IsString, IsInt, IsOptional, IsJSON } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserActivityLogDto {
    @ApiProperty({ description: '客户ID', required: false })
    @IsInt()
    @IsOptional()
    customerId?: number;

    @ApiProperty({ description: '手机号', required: false })
    @IsString()
    @IsOptional()
    phone?: string;

    @ApiProperty({ description: '行为类型' })
    @IsString()
    actionType: string;

    @ApiProperty({ description: '平台', required: false })
    @IsString()
    @IsOptional()
    platform?: string;

    @ApiProperty({ description: '页面路径', required: false })
    @IsString()
    @IsOptional()
    pagePath?: string;

    @ApiProperty({ description: '来源页面', required: false })
    @IsString()
    @IsOptional()
    referrer?: string;

    @ApiProperty({ description: '扩展数据', required: false })
    @IsOptional()
    extraData?: any;
}
