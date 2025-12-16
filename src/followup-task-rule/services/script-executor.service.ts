import { Injectable, Logger } from "@nestjs/common";
import { VM } from "vm2";

/**
 * 脚本执行器服务
 * 使用VM2在沙箱环境中安全执行JavaScript脚本
 */
@Injectable()
export class ScriptExecutorService {
  private readonly logger = new Logger(ScriptExecutorService.name);

  /**
   * 执行JavaScript脚本
   * @param script - 要执行的脚本代码
   * @param context - 传递给脚本的上下文对象
   * @param securityConfig - 安全配置
   * @returns 脚本执行结果
   */
  async execute(
    script: string,
    context: any,
    securityConfig?: {
      timeout?: number;
      memoryLimit?: string;
      allowedServices?: string[];
    }
  ): Promise<{
    matched: boolean;
    tasks: Array<{
      customerId: number;
      priority?: string;
      notes?: string;
      startDateTime?: Date;
      endDateTime?: Date;
      order_id?: number;
      group_id?: number;
    }>;
  }> {
    const startTime = Date.now();
    const timeout = securityConfig?.timeout || 5000; // 默认5秒超时

    try {
      this.logger.debug("开始执行脚本");

      // 创建VM2实例
      const vm = new VM({
        timeout,
        sandbox: {
          context,
          console: {
            log: (...args: any[]) =>
              this.logger.debug(
                `[脚本输出] ${args.map((a) => (typeof a === "object" ? JSON.stringify(a) : String(a))).join(" ")}`
              ),
            error: (...args: any[]) =>
              this.logger.error(
                `[脚本错误] ${args.map((a) => (typeof a === "object" ? JSON.stringify(a) : String(a))).join(" ")}`
              ),
            warn: (...args: any[]) =>
              this.logger.warn(
                `[脚本警告] ${args.map((a) => (typeof a === "object" ? JSON.stringify(a) : String(a))).join(" ")}`
              ),
          },
          // 提供工具函数
          utils: this.createUtils(),
        },
      });

      // 执行脚本（包装在函数中以支持return语句）
      const wrappedScript = `(function() { ${script} })()`;
      const result = vm.run(wrappedScript);

      const executionTime = Date.now() - startTime;
      this.logger.debug(`脚本执行完成，耗时: ${executionTime}ms`);

      // 验证返回值格式
      if (!result || typeof result !== "object") {
        throw new Error("脚本必须返回一个对象");
      }

      if (typeof result.matched !== "boolean") {
        throw new Error("脚本返回值必须包含 matched 字段（boolean类型）");
      }

      if (!Array.isArray(result.tasks)) {
        throw new Error("脚本返回值必须包含 tasks 字段（数组类型）");
      }

      // 验证任务对象格式
      for (const task of result.tasks) {
        // taskTypeCode 不再需要，从规则的 task_dict_id 中获取
        if (!task.customerId || typeof task.customerId !== "number") {
          throw new Error("任务对象必须包含 customerId 字段（数字类型）");
        }
      }

      return result;
    } catch (error) {
      const executionTime = Date.now() - startTime;
      this.logger.error(
        `脚本执行失败，耗时: ${executionTime}ms，错误: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * 创建工具函数对象
   */
  private createUtils() {
    return {
      // 日期工具
      now: () => new Date(),
      addDays: (date: Date, days: number) => {
        const result = new Date(date);
        result.setDate(result.getDate() + days);
        return result;
      },
      addMonths: (date: Date, months: number) => {
        const result = new Date(date);
        result.setMonth(result.getMonth() + months);
        return result;
      },
      daysBetween: (date1: Date, date2: Date) => {
        const diffTime = Math.abs(date2.getTime() - date1.getTime());
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      },
      formatDate: (date: Date, format: string) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        const hours = String(date.getHours()).padStart(2, "0");
        const minutes = String(date.getMinutes()).padStart(2, "0");
        const seconds = String(date.getSeconds()).padStart(2, "0");

        return format
          .replace("YYYY", String(year))
          .replace("MM", month)
          .replace("DD", day)
          .replace("HH", hours)
          .replace("mm", minutes)
          .replace("ss", seconds);
      },
      // 获取指定日期当天的开始时间（00:00:00.000）
      getDayStart: (date: Date | string) => {
        const d = new Date(date);
        d.setHours(0, 0, 0, 0);
        return d;
      },
      // 获取指定日期当天的结束时间（23:59:59）
      getDayEnd: (date: Date | string) => {
        const d = new Date(date);
        d.setHours(23, 59, 59, 0);
        return d;
      },
      // 获取指定日期下一天的开始时间（00:00:00.000）
      getNextDayStart: (date: Date | string) => {
        const nextDay = new Date(date);
        nextDay.setDate(nextDay.getDate() + 1);
        nextDay.setHours(0, 0, 0, 0);
        return nextDay;
      },
      // 获取指定日期下一天的结束时间（23:59:59）
      getNextDayEnd: (date: Date | string) => {
        const nextDay = new Date(date);
        nextDay.setDate(nextDay.getDate() + 1);
        nextDay.setHours(23, 59, 59, 0);
        return nextDay;
      },

      // 数据处理工具
      sum: (array: any[], field: string) => {
        return array.reduce((sum, item) => sum + (item[field] || 0), 0);
      },
      avg: (array: any[], field: string) => {
        if (array.length === 0) return 0;
        const total = array.reduce((sum, item) => sum + (item[field] || 0), 0);
        return total / array.length;
      },
      max: (array: any[], field: string) => {
        if (array.length === 0) return null;
        return Math.max(...array.map((item) => item[field] || 0));
      },
      min: (array: any[], field: string) => {
        if (array.length === 0) return null;
        return Math.min(...array.map((item) => item[field] || 0));
      },
      count: (array: any[]) => {
        return array.length;
      },

      // 字符串工具
      contains: (str: string, keyword: string) => {
        return str && str.includes(keyword);
      },
      isEmpty: (str: string) => {
        return !str || str.trim().length === 0;
      },
    };
  }

  /**
   * 验证脚本语法
   * @param script - 要验证的脚本
   * @returns 验证结果
   */
  validateScript(script: string): { valid: boolean; error?: string } {
    try {
      const vm = new VM({
        timeout: 1000,
        sandbox: {},
      });

      // 尝试编译脚本
      vm.run(`(function() { ${script} })`);

      return { valid: true };
    } catch (error) {
      return {
        valid: false,
        error: error.message,
      };
    }
  }
}
