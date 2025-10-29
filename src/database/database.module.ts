import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

import { User } from '../entities/user.entity';
import { DialogueRecord } from '../entities/dialogue-record.entity';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: parseInt(configService.get<string>('DB_PORT', '3306'), 10),
        username: configService.get<string>('DB_USERNAME', 'root'),
        password: configService.get<string>('DB_PASSWORD', ''),
        database: configService.get<string>('DB_DATABASE', 'ai_chat_service'),
        entities: [
          User,
          DialogueRecord,
          __dirname + '/../**/*.entity{.ts,.js}',
        ],
        synchronize: configService.get<boolean>('DB_SYNCHRONIZE', false),
        logging: configService.get<boolean>('DB_LOGGING', false),
        autoLoadEntities: true,
        timezone: 'Z',
        // 可选的连接池配置
        pool: {
          max: parseInt(configService.get<string>('DB_POOL_MAX', '10'), 10),
          min: parseInt(configService.get<string>('DB_POOL_MIN', '2'), 10),
          acquire: parseInt(configService.get<string>('DB_POOL_ACQUIRE', '30000'), 10),
          idle: parseInt(configService.get<string>('DB_POOL_IDLE', '10000'), 10),
        },
      }),
    }),
  ],
  providers: [],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}