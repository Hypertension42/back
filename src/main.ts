import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  // 创建应用实例
  const app = await NestFactory.create(AppModule);

  // 获取配置服务
  const configService = app.get(ConfigService);

  // 设置全局管道以启用数据验证
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // 从环境变量获取端口，如果不存在则使用默认端口3000
  const port = configService.get<number>('PORT') || 3000;

  // 启用CORS
  app.enableCors({
    origin: configService.get<string>('CORS_ORIGIN') || '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // 启动应用
  await app.listen(port);
  console.log(`🚀 AI Chat Service is running on: http://localhost:${port}`);
}

// 启动应用
bootstrap().catch(console.error);