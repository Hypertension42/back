import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface DialogueResponse {
  status: 'success' | 'error';
  dialogue?: string;
  message?: string;
  metadata?: Record<string, any>;
}

export interface DialogueRequest {
  roleId: string;
  userInput: string;
  userId?: string;
  timestamp?: Date;
}

/**
 * AI对话服务
 * 提供与AI API的连接和对话处理功能
 */
@Injectable()
export class AiChatService {
  private readonly logger = new Logger(AiChatService.name);

  constructor(private readonly configService: ConfigService) {}

  /**
   * 模拟与AI API的对话
   * @param roleId 角色ID
   * @param userInput 用户输入
   * @returns 对话响应
   */
  async simulateDialogue(roleId: string, userInput: string): Promise<DialogueResponse> {
    try {
      // 记录API密钥使用情况（模拟）
      const apiKey = this.configService.get<string>('AI_API_KEY');
      this.logger.debug(`Using API key: ${apiKey ? '***' : 'not configured'}`);

      // 验证API密钥
      if (!apiKey) {
        this.logger.error('API key is not configured');
        return {
          status: 'error',
          message: 'API key is not configured',
        };
      }

      // 模拟API调用延迟
      await this.simulateApiDelay();

      // 模拟API调用结果
      return this.simulateApiResponse(roleId, userInput);
    } catch (error) {
      this.logger.error('Failed to simulate dialogue', error);
      return {
        status: 'error',
        message: 'Failed to process dialogue',
      };
    }
  }

  /**
   * 模拟API调用延迟
   */
  private async simulateApiDelay(): Promise<void> {
    // 模拟1500ms的API调用延迟
    const delay = this.configService.get<number>('API_TIMEOUT') || 1500;
    return new Promise(resolve => setTimeout(resolve, delay));
  }

  /**
   * 模拟API响应
   */
  private simulateApiResponse(roleId: string, userInput: string): DialogueResponse {
    // 模拟5%的失败率
    const failureRate = 0.05;
    if (Math.random() < failureRate) {
      return {
        status: 'error',
        message: 'Service temporarily unavailable',
      };
    }

    // 生成AI回复内容
    const aiResponse = this.generateAiResponse(roleId, userInput);

    return {
      status: 'success',
      dialogue: aiResponse,
      metadata: {
        generatedAt: new Date().toISOString(),
        requestId: this.generateRequestId(),
        roleId,
      },
    };
  }

  /**
   * 根据角色ID生成AI回复
   */
  private generateAiResponse(roleId: string, userInput: string): string {
    // 基于角色ID生成不同的回复风格
    const roleResponses: Record<string, () => string> = {
      'assistant': this.generateAssistantResponse,
      'expert': this.generateExpertResponse,
      'friendly': this.generateFriendlyResponse,
      'formal': this.generateFormalResponse,
    };

    // 如果角色ID不在预定义列表中，使用默认回复
    if (roleResponses[roleId]) {
      return roleResponses[roleId]();
    }

    // 默认回复生成器
    return this.generateDefaultResponse(userInput);
  }

  /**
   * 生成助手风格回复
   */
  private generateAssistantResponse(): string {
    const responses = [
      '好的，我理解您的问题。让我为您提供详细信息。',
      '关于这个话题，我建议您考虑以下几点：',
      '我来帮您分析这个问题。首先，我们需要了解...',
      '您提到的这个问题，这是一个很有意思的问题。让我为您解答：',
    ];

    return responses[Math.floor(Math.random() * responses.length)];
  }

  /**
   * 生成专家风格回复
   */
  private generateExpertResponse(): string {
    const responses = [
      '从专业角度分析，这个问题需要考虑以下因素：',
      '基于最新研究，这个问题的主要特点是...',
      '专家建议对于这个问题应该采取...',
      '在学术领域，这个问题被定义为...',
    ];

    return responses[Math.floor(Math.random() * responses.length)];
  }

  /**
   * 生成友好风格回复
   */
  private generateFriendlyResponse(): string {
    const responses = [
      '嗨！很高兴您问到这个问题。让我为您解释一下：',
      '关于这个问题，我觉得...',
      '你知道吗？这个问题其实...',
      '让我用简单的方式解释这个问题：',
    ];

    return responses[Math.floor(Math.random() * responses.length)];
  }

  /**
   * 生成正式风格回复
   */
  private generateFormalResponse(): string {
    const responses = [
      '根据相关资料，这个问题可描述为：',
      '正式文件指出，这个问题应被理解为：',
      '依据行业标准，这个问题的定义是：',
      '在正式场合中，这个问题通常指：',
    ];

    return responses[Math.floor(Math.random() * responses.length)];
  }

  /**
   * 生成默认回复
   */
  private generateDefaultResponse(input: string): string {
    const defaultResponses = [
      `这是一个关于${input}的问题。让我为您提供相关信息：`,
      `您提到的${input}，我来为您详细说明：`,
      `关于${input}，我建议您考虑以下方面：`,
      `让我为您解释${input}的相关内容：`,
    ];

    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
  }

  /**
   * 生成请求ID
   */
  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 验证API密钥
   */
  validateApiKey(): boolean {
    const apiKey = this.configService.get<string>('AI_API_KEY');
    return !!apiKey && apiKey.length > 0;
  }

  /**
   * 获取API配置
   */
  getApiConfig() {
    return {
      timeout: this.configService.get<number>('API_TIMEOUT'),
      retryAttempts: this.configService.get<number>('API_RETRY_ATTEMPTS'),
      retryDelay: this.configService.get<number>('API_RETRY_DELAY'),
    };
  }

  /**
   * 检查服务状态
   */
  async healthCheck(): Promise<{ status: string; message: string }> {
    try {
      const apiKeyValid = this.validateApiKey();

      if (!apiKeyValid) {
        return {
          status: 'error',
          message: 'API key not configured',
        };
      }

      // 模拟健康检查
      await this.simulateApiDelay();

      return {
        status: 'healthy',
        message: 'AI service is operational',
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Health check failed',
      };
    }
  }
}