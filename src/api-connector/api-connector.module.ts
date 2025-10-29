import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppConfiguration } from '../config/configuration';
import { AiChatService } from './ai-chat.service';

@Module({
  imports: [
    // 导入配置模块，使配置服务可用
    ConfigModule,
  ],
  providers: [
    // 注册配置服务
    {
      provide: 'app',
      useFactory: (configService: ConfigService) => configService.get<AppConfiguration>('app'),
      inject: [ConfigService],
    },
    AiChatService,
  ],
  exports: [AiChatService], // 导出服务供其他模块使用
})
export class ApiConnectorModule {}