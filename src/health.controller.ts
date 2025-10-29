import { Controller, Get, Query, UseGuards } from '@nestjs/common';
// import { AiChatService } from '../api-connector/ai-chat.service';
/**
 * 健康检查控制器
 * 提供系统健康状态和API连接测试功能
 */
@Controller('health')
export class HealthController {
  // constructor(private readonly aiChatService: AiChatService) {}

  /**
   * 系统健康检查
   */
  @Get()
  async healthCheck() {
    try {
      // 检查API服务状态
      // const apiHealth = await this.aiChatService.healthCheck();

      return {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        version: process.env.APP_VERSION || '1.0.0',
        environment: process.env.NODE_ENV || 'development',
        // api: apiHealth,
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: (error as Error).message,
      };
    }
  }

  /**
   * 测试AI对话API
   */
  @Get('ai-test')
  async testAiApi(
    @Query('roleId') roleId: string = 'assistant',
    @Query('message') message: string = '你好，测试一下AI对话功能'
  ) {
    try {
      // const response = await this.aiChatService.simulateDialogue(roleId, message);

      return {
        status: 'success',
        timestamp: new Date().toISOString(),
        input: { roleId, message },
        // output: response,
        output: 'AI对话功能已模拟（实际实现请参考AiChatService）',
      };
    } catch (error) {
      return {
        status: 'error',
        timestamp: new Date().toISOString(),
        error: (error as Error).message,
      };
    }
  }
}