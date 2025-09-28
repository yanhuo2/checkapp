import { IsNotEmpty, IsOptional, IsString, IsNumber, IsDate, IsEnum } from 'class-validator';

/**
 * 表示Excel中的一行数据
 */
export class ExcelRowDto {
  @IsNotEmpty({ message: '身份证号不能为空' })
  @IsString()
  customer_id: string;

  @IsNotEmpty({ message: '姓名不能为空' })
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  remark?: string;

  @IsOptional()
  @IsString()
  phone: string;

  @IsOptional()
  @IsEnum(['男', '女'], { message: '性别必须为"男"或"女"' })
  gender: string;

  @IsOptional()
  @IsDate()
  birthday?: Date;

  @IsOptional()
  @IsString()
  order_code?: string;

  @IsOptional()
  @IsDate()
  order_time?: Date;

  @IsOptional()
  @IsString()
  order_type?: string;

  @IsOptional()
  @IsString()
  check_group_id?: string;

  @IsOptional()
  @IsString()
  check_group_name?: string;

  @IsOptional()
  @IsString()
  pkg_id?: string;

  @IsOptional()
  @IsString()
  pkg_name?: string;

  @IsOptional()
  @IsDate()
  exam_date?: Date;

  @IsOptional()
  @IsNumber()
  height?: number;

  @IsOptional()
  @IsNumber()
  weight?: number;

  @IsOptional()
  @IsNumber()
  bust?: number;

  @IsOptional()
  @IsNumber()
  waist?: number;

  @IsOptional()
  @IsNumber()
  hip?: number;

  @IsOptional()
  @IsNumber()
  systolic_pressure?: number;

  @IsOptional()
  @IsNumber()
  diastolic_pressure?: number;

  @IsOptional()
  @IsString()
  diagnosis_code?: string;

  @IsOptional()
  @IsString()
  diagnosis_name?: string;

  @IsOptional()
  @IsString()
  summary_advise?: string;

  @IsOptional()
  @IsString()
  consult_advise?: string;

  // 内部使用的字段，不从Excel中读取
  _conflict_type?: string;
  _existing_order_code?: string;
  _processed?: boolean;
  _generatedOrderCode?: string;
} 