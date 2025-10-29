import { Injectable } from '@nestjs/common';
import { User } from '../entities/user.entity';
import { DialogueRecord } from '../entities/dialogue-record.entity';

/**
 * 用户角色配置服务
 * 提供用户角色管理的实用方法
 */
@Injectable()
export class UserRoleService {

  /**
   * 验证用户角色配置格式
   * @param roleConfigs 角色配置数组
   * @returns 验证结果
   */
  validateRoleConfigs(roleConfigs: any[]): boolean {
    return roleConfigs.every(config => {
      return config.id &&
             config.name &&
             typeof config.id === 'string' &&
             typeof config.name === 'string';
    });
  }

  /**
   * 格式化角色配置
   * @param roleConfigs 角色配置数组
   * @returns 格式化后的配置
   */
  formatRoleConfigs(roleConfigs: any[]): Array<{
    id: string;
    name: string;
    avatarUrl?: string;
    createdAt?: Date;
  }> {
    return roleConfigs.map(config => ({
      id: config.id,
      name: config.name,
      avatarUrl: config.avatarUrl || undefined,
      createdAt: config.createdAt || new Date(),
    }));
  }

  /**
   * 限制角色配置数量（最多2个）
   * @param roleConfigs 角色配置数组
   * @returns 限制后的配置
   */
  limitRoleConfigs(roleConfigs: any[]): any[] {
    return roleConfigs.slice(0, 2);
  }

  /**
   * 创建用户对话历史统计
   * @param dialogueRecords 对话记录数组
   * @returns 统计信息
   */
  createDialogueStatistics(dialogueRecords: DialogueRecord[]): {
    totalMessages: number;
    userMessages: number;
    aiMessages: number;
    messageTypes: Record<string, number>;
    recentMessages: number;
    oldestMessage: Date | null;
    newestMessage: Date | null;
  } {
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const stats = {
      totalMessages: dialogueRecords.length,
      userMessages: 0,
      aiMessages: 0,
      messageTypes: {} as Record<string, number>,
      recentMessages: 0,
      oldestMessage: dialogueRecords[0]?.timestamp || null,
      newestMessage: dialogueRecords[dialogueRecords.length - 1]?.timestamp || null,
    };

    for (const record of dialogueRecords) {
      // 统计消息类型
      stats.messageTypes[record.messageType || 'text'] =
        (stats.messageTypes[record.messageType || 'text'] || 0) + 1;

      // 统计发送者
      if (record.sender === 'user') {
        stats.userMessages++;
      } else {
        stats.aiMessages++;
      }

      // 统计最近一周的消息
      if (record.timestamp >= oneWeekAgo) {
        stats.recentMessages++;
      }

      // 更新时间戳
      if (record.timestamp < stats.oldestMessage) {
        stats.oldestMessage = record.timestamp;
      }
      if (record.timestamp > stats.newestMessage) {
        stats.newestMessage = record.timestamp;
      }
    }

    return stats;
  }

  /**
   * 获取用户的角色使用统计
   * @param dialogueRecords 对话记录数组
   * @returns 角色使用统计
   */
  getRoleUsageStatistics(dialogueRecords: DialogueRecord[]): Record<string, {
    messageCount: number;
    lastUsed: Date;
  }> {
    const stats: Record<string, {
      messageCount: number;
      lastUsed: Date;
    }> = {};

    for (const record of dialogueRecords) {
      if (!stats[record.roleId]) {
        stats[record.roleId] = {
          messageCount: 0,
          lastUsed: record.timestamp,
        };
      }

      stats[record.roleId].messageCount++;
      if (record.timestamp > stats[record.roleId].lastUsed) {
        stats[record.roleId].lastUsed = record.timestamp;
      }
    }

    return stats;
  }

  /**
   * 验证对话记录
   * @param record 对话记录
   * @returns 验证结果
   */
  validateDialogueRecord(record: DialogueRecord): boolean {
    return (
      record.userId !== undefined &&
      record.userId !== '' &&
      record.roleId !== undefined &&
      record.roleId !== '' &&
      record.sender !== undefined &&
      (record.sender === 'user' || record.sender === 'ai') &&
      record.content !== undefined &&
      record.content !== '' &&
      typeof record.content === 'string' &&
      record.content.trim().length > 0 &&
      typeof record.isRead === 'boolean'
    );
  }

  /**
   * 格式化对话记录为API响应格式
   * @param records 对话记录数组
   * @returns 格式化后的记录
   */
  formatDialogueRecords(records: DialogueRecord[]): any[] {
    return records.map(record => ({
      id: record.id,
      userId: record.userId,
      roleId: record.roleId,
      sender: record.sender,
      content: record.content,
      messageType: record.messageType,
      metadata: record.getMetadata(),
      isRead: record.isRead,
      timestamp: record.timestamp,
    }));
  }

  /**
   * 创建用户角色配置的默认值
   * @param userId 用户ID
   * @returns 默认用户配置
   */
  createDefaultUserConfig(userId: string): Partial<User> {
    return {
      userId,
      isActive: true,
      roleConfigs: JSON.stringify([]),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  /**
   * 创建默认角色配置
   * @param id 角色ID
   * @param name 角色名称
   * @param avatarUrl 角色头像URL
   * @returns 角色配置对象
   */
  createDefaultRoleConfig(id: string, name: string, avatarUrl?: string): {
    id: string;
    name: string;
    avatarUrl?: string;
  } {
    return {
      id,
      name,
      avatarUrl,
    };
  }
}