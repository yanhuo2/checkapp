import { registerDecorator, ValidationOptions, ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';

/**
 * 自定义邮箱验证器 - 允许空值、"-"或有效的邮箱格式
 */
@ValidatorConstraint({ name: 'isEmailOrEmpty', async: false })
export class IsEmailOrEmptyConstraint implements ValidatorConstraintInterface {
  validate(value: any): boolean {
    // 如果值为空、null、undefined或"-"，则认为是有效的
    if (!value || value === '' || value === '-') {
      return true;
    }
    
    // 如果值不为空，则验证邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
  }

  defaultMessage(): string {
    return '邮箱格式不正确，请填写有效的邮箱地址或留空';
  }
}

/**
 * 邮箱或空值验证装饰器
 * @param validationOptions 验证选项
 */
export function IsEmailOrEmpty(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsEmailOrEmptyConstraint,
    });
  };
}
