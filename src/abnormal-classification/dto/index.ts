import { IsEnum, IsOptional, IsString, IsDateString, IsInt } from 'class-validator';
import { Type } from 'class-transformer';

export class StatisticsQueryDto {
    @IsEnum(['month', 'year', 'quarter', 'custom'])
    filterType: 'month' | 'year' | 'quarter' | 'custom';

    @IsOptional()
    @IsString()
    month?: string; // YYYY-MM格式

    @IsOptional()
    @IsString()
    year?: string; // YYYY格式

    @IsOptional()
    @IsInt()
    @Type(() => Number)
    quarter?: number; // 1-4

    @IsOptional()
    @IsDateString()
    startDate?: string; // YYYY-MM-DD格式

    @IsOptional()
    @IsDateString()
    endDate?: string; // YYYY-MM-DD格式

    @IsOptional()
    @IsInt()
    @Type(() => Number)
    hospitalId?: number;
}

export class UserListQueryDto {
    @IsEnum(['A', 'B'])
    classificationType: 'A' | 'B';

    @IsDateString()
    startDate: string;

    @IsDateString()
    endDate: string;

    @IsOptional()
    @IsInt()
    @Type(() => Number)
    hospitalId?: number;

    @IsOptional()
    @IsInt()
    @Type(() => Number)
    page?: number = 1;

    @IsOptional()
    @IsInt()
    @Type(() => Number)
    pageSize?: number = 20;

    @IsOptional()
    @IsString()
    keyword?: string;
}

export class StatisticsResultDto {
    period: string;
    totalOrders: number;
    aTypeCount: number;
    aTypePercentage: string;
    aFollowupRate: string;
    bTypeCount: number;
    bTypePercentage: string;
    bFollowupRate: string;
}

export class UserListResultDto {
    list: any[];
    total: number;
    page: number;
    pageSize: number;
}
