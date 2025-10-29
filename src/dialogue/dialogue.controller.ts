import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
} from '@nestjs/common';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { DialogueService } from './dialogue.service';
import { SetRoleConfigDto, DialogueMessageDto } from './dtos';
import {
  DialogueResponse,
  DialogueError,
  DialogueHistoryResponse,
} from './dtos/dialogue-response.dto';

@Controller('dialogue')
export class DialogueController {
  constructor(private readonly dialogueService: DialogueService) {}

  /**
   * 设置角色配置
   */
  @Post('config')
  @HttpCode(HttpStatus.OK)
  async setRoleConfig(@Body() setRoleConfigDto: SetRoleConfigDto): Promise<any> {
    try {
      const user = await this.dialogueService.setRoleConfig(setRoleConfigDto);

      return {
        status: 'success',
        message: '角色配置设置成功',
        data: {
          userId: user.userId,
          activeRoleId: user.activeRoleId,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
        timestamp: new Date(),
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * 对话交互
   */
  @Post('chat')
  @HttpCode(HttpStatus.OK)
  async chat(@Body() dialogueMessageDto: DialogueMessageDto): Promise<DialogueResponse | DialogueError> {
    try {
      const result = await this.dialogueService.processDialogue(dialogueMessageDto);

      return {
        status: 'success',
        message: result.message,
        timestamp: result.timestamp,
        metadata: result.metadata,
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }

      // AI服务错误
      return {
        status: 'error',
        message: 'AI服务暂不可用，请稍后重试',
        timestamp: new Date(),
      };
    }
  }

  /**
   * 获取对话历史
   */
  @Get('history/:userId')
  @HttpCode(HttpStatus.OK)
  async getDialogueHistory(
    @Param('userId') userId: string,
    @Query('page', ParseIntPipe) page: number = 1,
    @Query('limit', ParseIntPipe) limit: number = 50,
    @Query('roleId') roleId?: string,
    @Query('sender') sender?: 'user' | 'ai'
  ): Promise<DialogueHistoryResponse> {
    try {
      const history = await this.dialogueService.getDialogueHistory(
        userId,
        page,
        limit,
        roleId,
        sender
      );

      return {
        ...history,
        timestamp: new Date(),
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * 获取当前角色配置
   */
  @Get('config/:userId')
  @HttpCode(HttpStatus.OK)
  async getRoleConfig(@Param('userId') userId: string): Promise<any> {
    try {
      const user = await this.dialogueService.getUserRoleConfig(userId);

      return {
        status: 'success',
        message: '获取角色配置成功',
        data: {
          userId: user.userId,
          activeRoleId: user.activeRoleId,
          roleConfigs: user.getRoleConfigs(),
          isActive: user.isActive,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
        timestamp: new Date(),
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * 清除对话历史
   */
  @Post('history/clear/:userId')
  @HttpCode(HttpStatus.OK)
  async clearDialogueHistory(@Param('userId') userId: string): Promise<any> {
    try {
      await this.dialogueService.clearDialogueHistory(userId);

      return {
        status: 'success',
        message: '对话历史清除成功',
        timestamp: new Date(),
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * 获取角色使用统计
   */
  @Get('statistics/:userId')
  @HttpCode(HttpStatus.OK)
  async getRoleStatistics(@Param('userId') userId: string): Promise<any> {
    try {
      const statistics = await this.dialogueService.getRoleUsageStatistics(userId);

      return {
        status: 'success',
        message: '获取角色使用统计成功',
        data: statistics,
        timestamp: new Date(),
      };
    } catch (error) {
      throw error;
    }
  }
}