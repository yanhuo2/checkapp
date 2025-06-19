import { DataSource, DataSourceOptions } from 'typeorm';
import * as dotenv from 'dotenv';
import { databaseConfig } from './database.config';

dotenv.config();

const config: DataSourceOptions = {
  ...(databaseConfig as DataSourceOptions),
  migrations: [__dirname + '/../../migrations/*{.ts,.js}'],
  migrationsTableName: 'migrations',
};

export default new DataSource(config);
