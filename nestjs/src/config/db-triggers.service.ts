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
      
      // 首先尝试从 dist 目录中加载
      let triggerFilePath = path.join(process.cwd(), 'nestjs', 'dist', 'sql', 'triggers.sql');
      
      // 如果 dist 目录中不存在，尝试从源码目录加载
      if (!fs.existsSync(triggerFilePath)) {
        triggerFilePath = path.join(process.cwd(), 'nestjs', 'sql', 'triggers.sql');
      }
      
      // 如果源码目录也不存在，尝试仅从 dist/sql 目录加载
      if (!fs.existsSync(triggerFilePath)) {
        triggerFilePath = path.join(process.cwd(), 'dist', 'sql', 'triggers.sql');
      }
      
      // 如果还是不存在，尝试从当前目录的 sql 子目录加载
      if (!fs.existsSync(triggerFilePath)) {
        triggerFilePath = path.join(process.cwd(), 'sql', 'triggers.sql');
      }
      
      if (!fs.existsSync(triggerFilePath)) {
        this.logger.error(`Trigger SQL file not found at ${triggerFilePath}`);
        return;
      }
      
      // 读取SQL文件内容
      const sqlContent = fs.readFileSync(triggerFilePath, 'utf8');
      
      // 检查触发器是否存在
      const checkCmd = `mysql -h ${host} -P ${port} -u ${username} -p'${password}' -e "SELECT TRIGGER_NAME FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA = '${database}' AND TRIGGER_NAME = 'update_customer_status_on_order';" | grep update_customer_status_on_order`;
      
      try {
        await execAsync(checkCmd);
        this.logger.log('Triggers already exist, skipping creation');
        return;
      } catch (error) {
        // 如果grep没有找到匹配项，说明触发器不存在
        this.logger.log('Triggers do not exist, creating...');
        
        // 执行SQL创建触发器 - 使用文件路径方式执行
        await execAsync(`mysql -h ${host} -P ${port} -u ${username} -p'${password}' ${database} < ${triggerFilePath}`);
        this.logger.log('Triggers created successfully');
      }
    } catch (error) {
      this.logger.error('Failed to setup triggers:', error);
    }
  }
} 