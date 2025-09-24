import { IsString, IsOptional, IsDateString, IsNumber, Min, Max, Length, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsEmailOrEmpty } from '../../common/validators/email-or-empty.validator';

/**
 * 更新客户基本信息DTO
 */
export class UpdateCustomerBasicInfoDto {
  @ApiProperty({ description: '客户姓名', example: '张三' })
  @IsString({ message: '姓名必须是字符串' })
  @Length(1, 100, { message: '姓名长度必须在1-100个字符之间' })
  name: string;

  @ApiProperty({ description: '性别', example: '男', enum: ['男', '女'] })
  @IsString({ message: '性别必须是字符串' })
  @Length(1, 10, { message: '性别长度必须在1-10个字符之间' })
  gender: string;

  @ApiProperty({ description: '生日', example: '1990-01-01', required: false })
  @IsOptional()
  @IsDateString({}, { message: '生日格式不正确，请使用YYYY-MM-DD格式' })
  birthday?: string;

  @ApiProperty({ description: '身份证号', example: '110101199001011234' })
  @IsString({ message: '身份证号必须是字符串' })
  @Length(15, 18, { message: '身份证号长度必须在15-18个字符之间' })
  @Matches(/^[0-9Xx]+$/, { message: '身份证号只能包含数字和X' })
  customerNumber: string;

  @ApiProperty({ description: '手机号', example: '13800138000' })
  @IsString({ message: '手机号必须是字符串' })
  @Length(11, 11, { message: '手机号必须是11位数字' })
  @Matches(/^1[3-9]\d{9}$/, { message: '手机号格式不正确' })
  phone: string;

  @ApiProperty({ description: '邮箱', example: 'zhangsan@example.com', required: false })
  @IsOptional()
  @IsEmailOrEmpty({ message: '邮箱格式不正确，请填写有效的邮箱地址或留空' })
  email?: string;

  @ApiProperty({ description: '身高(cm)', example: 175, required: false })
  @IsOptional()
  @IsNumber({}, { message: '身高必须是数字' })
  @Min(50, { message: '身高不能小于50cm' })
  @Max(250, { message: '身高不能大于250cm' })
  height?: number;

  @ApiProperty({ description: '体重(kg)', example: 70, required: false })
  @IsOptional()
  @IsNumber({}, { message: '体重必须是数字' })
  @Min(20, { message: '体重不能小于20kg' })
  @Max(200, { message: '体重不能大于200kg' })
  weight?: number;

  @ApiProperty({ description: '婚姻状况', example: '已婚', required: false })
  @IsOptional()
  @IsString({ message: '婚姻状况必须是字符串' })
  maritalStatus?: string;

  @ApiProperty({ description: '联系地址', example: '北京市朝阳区建国路88号', required: false })
  @IsOptional()
  @IsString({ message: '联系地址必须是字符串' })
  @Length(0, 255, { message: '联系地址长度不能超过255个字符' })
  address?: string;

  @ApiProperty({ description: '职业', example: '软件工程师', required: false })
  @IsOptional()
  @IsString({ message: '职业必须是字符串' })
  @Length(0, 50, { message: '职业长度不能超过50个字符' })
  occupation?: string;

  @ApiProperty({ description: '血型', example: 'A型', required: false })
  @IsOptional()
  @IsString({ message: '血型必须是字符串' })
  @Length(0, 10, { message: '血型长度不能超过10个字符' })
  bloodType?: string;

  @ApiProperty({ description: '紧急联系人', example: '李四', required: false })
  @IsOptional()
  @IsString({ message: '紧急联系人必须是字符串' })
  @Length(0, 50, { message: '紧急联系人长度不能超过50个字符' })
  emergencyContact?: string;

  @ApiProperty({ description: '紧急联系电话', example: '13900139000', required: false })
  @IsOptional()
  @IsString({ message: '紧急联系电话必须是字符串' })
  @Length(0, 50, { message: '紧急联系电话长度不能超过50个字符' })
  emergencyPhone?: string;

  @ApiProperty({ description: '医保类型', example: '城镇职工医保', required: false })
  @IsOptional()
  @IsString({ message: '医保类型必须是字符串' })
  @Length(0, 50, { message: '医保类型长度不能超过50个字符' })
  insuranceType?: string;
}
