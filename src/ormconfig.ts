import { ConfigService } from '@nestjs/config';

// Helper function to safely parse environment variables
function safeParseInt(value: string | undefined, defaultValue: number): number {
  const parsed = parseInt(value || '', 10);
  return isNaN(parsed) ? defaultValue : parsed;
}

export default {
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: safeParseInt(process.env.DB_PORT, 3306),
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || 'ai_chat_service',
  entities: [__dirname + '/**/*.entity{.ts,.js}'],
  synchronize: process.env.NODE_ENV !== 'production', // 生产环境不建议使用
  logging: process.env.NODE_ENV !== 'production',
  autoLoadEntities: true,
  timezone: 'Z',
};