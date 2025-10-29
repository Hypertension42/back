import { Injectable, Logger, NotFoundException, InternalServerErrorException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, In } from 'typeorm';
import { User } from '../entities/user.entity';
import { DialogueRecord } from '../entities/dialogue-record.entity';
import { AiChatService } from '../api-connector/ai-chat.service';
import { UserRoleService } from '../services/user-role.service';
import { SetRoleConfigDto, DialogueMessageDto } from './dtos';

@Injectable()
export class DialogueService {
  private readonly logger = new Logger(DialogueService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(DialogueRecord)
    private readonly dialogueRecordRepository: Repository<DialogueRecord>,
    private readonly dataSource: DataSource,
    private readonly aiChatService: AiChatService,
    private readonly userRoleService: UserRoleService,
  ) {}

  /**
   * 设置用户的角色配置
   */
  async setRoleConfig(setRoleConfigDto: SetRoleConfigDto): Promise<User> {
    try {
      const { userId, activeRoleId } = setRoleConfigDto;

      // 验证输入
      if (!userId || !activeRoleId) {
        throw new BadRequestException('用户ID和角色ID不能为空');
      }

      // 开始事务
      const queryRunner = this.dataSource.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();

      try {
        // 查找用户
        let user = await queryRunner.manager.findOne(User, {
          where: { userId },
        });

        if (!user) {
          // 创建新用户
          user = new User();
          user.userId = userId;
          user.isActive = true;
          user.nickname = `用户${userId.substring(0, 8)}`;
          user = await queryRunner.manager.save(user);
        }

        // 更新活跃角色ID
        user.activeRoleId = activeRoleId;
        user.updatedAt = new Date();

        // 保存用户
        await queryRunner.manager.save(user);

        await queryRunner.commitTransaction();
        this.logger.log(`用户 ${userId} 的活跃角色已设置为 ${activeRoleId}`);
        return user;

      } catch (error) {
        await queryRunner.rollbackTransaction();
        this.logger.error(`设置角色配置失败: ${error instanceof Error ? error.message : 'Unknown error'}`, error instanceof Error ? error.stack : 'Unknown stack');
        throw new InternalServerErrorException('设置角色配置失败');
      } finally {
        await queryRunner.release();
      }

    } catch (error) {
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('设置角色配置失败');
    }
  }

  /**
   * 获取用户当前角色配置
   */
  async getUserRoleConfig(userId: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { userId },
    });

    if (!user) {
      throw new NotFoundException(`用户 ${userId} 不存在`);
    }

    return user;
  }

  /**
   * 对话交互处理
   */
  async processDialogue(dialogueMessageDto: DialogueMessageDto): Promise<any> {
    const { userId, userInput } = dialogueMessageDto;

    // 验证输入
    if (!userInput.trim()) {
      throw new BadRequestException('对话内容不能为空');
    }

    // 开始事务
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 获取用户信息
      const user = await queryRunner.manager.findOne(User, {
        where: { userId },
      });

      if (!user) {
        throw new NotFoundException(`用户 ${userId} 不存在`);
      }

      const activeRoleId = user.activeRoleId;
      if (!activeRoleId) {
        throw new BadRequestException('请先设置活跃角色');
      }

      // 记录用户消息
      const userMessage = new DialogueRecord();
      userMessage.userId = userId;
      userMessage.roleId = activeRoleId;
      userMessage.sender = 'user';
      userMessage.content = userInput.trim();
      userMessage.messageType = 'text';
      userMessage.metadata = JSON.stringify({
        source: 'web',
        inputLength: userInput.length,
      });
      userMessage.isRead = true;
      userMessage.timestamp = new Date();

      await queryRunner.manager.save(userMessage);

      // 调用AI服务
      const aiResponse = await this.aiChatService.simulateDialogue(activeRoleId, userInput);

      if (aiResponse.status === 'error') {
        await queryRunner.rollbackTransaction();
        this.logger.error(`AI服务调用失败: ${aiResponse.message}`);
        throw new InternalServerErrorException('AI服务暂不可用，请稍后重试');
      }

      // 记录AI消息
      const aiMessage = new DialogueRecord();
      aiMessage.userId = userId;
      aiMessage.roleId = activeRoleId;
      aiMessage.sender = 'ai';
      aiMessage.content = aiResponse.dialogue || 'AI回复';
      aiMessage.messageType = 'text';
      aiMessage.metadata = JSON.stringify({
        source: 'ai',
        responseId: aiResponse.metadata?.requestId,
        generatedAt: aiResponse.metadata?.generatedAt,
      });
      aiMessage.isRead = true;
      aiMessage.timestamp = new Date();

      await queryRunner.manager.save(aiMessage);

      await queryRunner.commitTransaction();

      this.logger.log(`对话处理完成: 用户 ${userId}, 角色 ${activeRoleId}`);

      return {
        status: 'success',
        message: aiResponse.dialogue,
        timestamp: new Date(),
        metadata: aiResponse.metadata,
      };

    } catch (error) {
      await queryRunner.rollbackTransaction();

      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error(`对话处理失败: ${error instanceof Error ? error.message : 'Unknown error'}`, error instanceof Error ? error.stack : 'Unknown stack');
      throw new InternalServerErrorException('对话处理失败');
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * 获取对话历史记录
   */
  async getDialogueHistory(
    userId: string,
    page: number = 1,
    limit: number = 50,
    roleId?: string,
    sender?: 'user' | 'ai'
  ): Promise<any> {
    try {
      // 验证参数
      const validatedPage = Math.max(1, page);
      const validatedLimit = Math.min(100, Math.max(1, limit)); // 限制每页最多100条
      const skip = (validatedPage - 1) * validatedLimit;

      // 构建查询条件
      const whereConditions: any = { userId };

      if (roleId) {
        whereConditions.roleId = roleId;
      }

      if (sender) {
        whereConditions.sender = sender;
      }

      // 查询总记录数
      const total = await this.dialogueRecordRepository.count({
        where: whereConditions,
      });

      // 查询分页记录
      const records = await this.dialogueRecordRepository.find({
        where: whereConditions,
        order: { timestamp: 'DESC' },
        skip,
        take: validatedLimit,
        select: [
          'id',
          'userId',
          'roleId',
          'sender',
          'content',
          'messageType',
          'isRead',
          'timestamp',
        ],
      });

      // 格式化记录
      const formattedRecords = records.map(record => ({
        id: record.id,
        userId: record.userId,
        roleId: record.roleId,
        sender: record.sender,
        content: record.content,
        messageType: record.messageType,
        isRead: record.isRead,
        timestamp: record.timestamp,
        // 注意：metadata 和其他字段不在select中，需要单独查询
      }));

      return {
        records: formattedRecords,
        total,
        page: validatedPage,
        limit: validatedLimit,
        totalPages: Math.ceil(total / validatedLimit),
      };

    } catch (error) {
      this.logger.error(`获取对话历史失败: ${error instanceof Error ? error.message : 'Unknown error'}`, error instanceof Error ? error.stack : 'Unknown stack');
      throw new InternalServerErrorException('获取对话历史失败');
    }
  }

  /**
   * 标记对话为已读
   */
  async markAsRead(recordId: number): Promise<void> {
    try {
      const result = await this.dialogueRecordRepository.update(
        { id: recordId },
        { isRead: true }
      );

      if (result.affected === 0) {
        throw new NotFoundException('对话记录不存在');
      }

    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('标记为已读失败');
    }
  }

  /**
   * 清除用户对话历史
   */
  async clearDialogueHistory(userId: string): Promise<void> {
    try {
      const result = await this.dialogueRecordRepository.delete({ userId });

      this.logger.log(`用户 ${userId} 的对话历史已清除，删除了 ${result.affected} 条记录`);

    } catch (error) {
      this.logger.error(`清除对话历史失败: ${error instanceof Error ? error.message : 'Unknown error'}`, error instanceof Error ? error.stack : 'Unknown stack');
      throw new InternalServerErrorException('清除对话历史失败');
    }
  }

  /**
   * 获取角色使用统计
   */
  async getRoleUsageStatistics(userId: string): Promise<any> {
    try {
      const records = await this.dialogueRecordRepository.find({
        where: { userId },
        order: { timestamp: 'DESC' },
      });

      return this.userRoleService.getRoleUsageStatistics(records);
    } catch (error) {
      this.logger.error(`获取角色使用统计失败: ${error instanceof Error ? error.message : 'Unknown error'}`, error instanceof Error ? error.stack : 'Unknown stack');
      throw new InternalServerErrorException('获取角色使用统计失败');
    }
  }

  /**
   * 验证用户是否存在
   */
  async validateUser(userId: string): Promise<boolean> {
    const user = await this.userRepository.findOne({
      where: { userId },
    });

    return !!user;
  }

  /**
   * 验证角色是否存在（基于用户配置的角色）
   */
  async validateRole(userId: string, roleId: string): Promise<boolean> {
    const user = await this.userRepository.findOne({
      where: { userId },
    });

    if (!user) {
      return false;
    }

    // 这里可以根据实际业务逻辑验证角色
    // 暂时简单返回true，因为角色配置是用户自己设置的
    return true;
  }
}