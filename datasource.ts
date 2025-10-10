import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { Order } from './src/order/entities/order.entity';
import { OrderCustomPrompt } from './src/order/entities/order-custom-prompt.entity';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || 'G3nt00567@',
  database: process.env.DB_DATABASE || 'check_in_app',
  entities: [__dirname + '/src/**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  synchronize: false,
  logging: process.env.NODE_ENV !== 'production',
  charset: 'utf8mb4',
  timezone: '+08:00',
  // 使用 mysql2 驱动解决认证问题
  driver: require('mysql2'),
}); 