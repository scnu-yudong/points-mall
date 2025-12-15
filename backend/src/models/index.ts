import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

// 支持 MySQL 和 SQL Server
const dbDialect = process.env.DB_DIALECT || 'mysql';
const dbPort = parseInt(process.env.DB_PORT || (dbDialect === 'mssql' ? '1433' : '3306'));

const sequelize = new Sequelize(
  process.env.DB_NAME || 'points_mall',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: dbPort,
    dialect: dbDialect as any,
    dialectOptions: dbDialect === 'mssql' ? {
      options: {
        encrypt: false, // 本地开发可以设为 false
        trustServerCertificate: true // 本地开发信任证书
      }
    } : {},
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

export { sequelize };
export default sequelize;

