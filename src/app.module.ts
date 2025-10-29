import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// 导入实体
import { User } from './entities/user.entity';
import { DialogueRecord } from './entities/dialogue-record.entity';

// 导入模块
import { ConfigurationModule } from './config/configuration.module';
import { DatabaseModule } from './database/database.module';
import { ApiConnectorModule } from './api-connector/api-connector.module';
import { DialogueModule } from './dialogue/dialogue.module';
import { HealthController } from './health.controller';

@Module({
  imports: [
    // 配置模块 - 用于加载环境变量和配置
    ConfigurationModule,

    // 数据库模块 - 配置TypeORM
    DatabaseModule,
    // API连接器模块
    ApiConnectorModule,
    // 对话模块
    DialogueModule,
  ],
  controllers: [HealthController],
  providers: [],
})
export class AppModule {}