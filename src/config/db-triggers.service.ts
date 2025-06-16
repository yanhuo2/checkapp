import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

@Injectable()
export class DbTriggersService implements OnModuleInit {
  private readonly logger = new Logger(DbTriggersService.name);

  constructor(private configService: ConfigService) {}

  async onModuleInit() {
    await this.setupTriggers();
  }

  async setupTriggers() {
    try {
      const host = this.configService.get<string>('DB_HOST');
      const port = this.configService.get<number>('DB_PORT');
      const username = this.configService.get<string>('DB_USERNAME');
      const password = this.configService.get<string>('DB_PASSWORD');
      const database = this.configService.get<string>('DB_DATABASE');
      
      this.logger.log('Setting up database triggers...');
      
      // 检查触发器是否存在
      const checkCmd = `mysql -h ${host} -P ${port} -u ${username} -p'${password}' -e "SELECT TRIGGER_NAME FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA = '${database}' AND TRIGGER_NAME = 'update_customer_status_on_order';" | grep update_customer_status_on_order`;
      
      try {
        await execAsync(checkCmd);
        this.logger.log('Triggers already exist, skipping creation');
        return;
      } catch (error) {
        // 如果grep没有找到匹配项，说明触发器不存在
        this.logger.log('Triggers do not exist, creating...');
        
        // 读取触发器SQL文件
        const triggerSqlPath = path.join(__dirname, '..', '..', 'sql', 'triggers.sql');
        
        if (fs.existsSync(triggerSqlPath)) {
          // 执行SQL创建触发器 - 使用文件路径方式执行
          await execAsync(`mysql -h ${host} -P ${port} -u ${username} -p'${password}' ${database} < ${triggerSqlPath}`);
          this.logger.log('Triggers created successfully');
        } else {
          this.logger.error(`Trigger SQL file not found at ${triggerSqlPath}`);
        }
      }
    } catch (error) {
      this.logger.error('Failed to setup triggers:', error);
    }
  }
} 