import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
  ManyToOne,
} from 'typeorm';
import { User } from './user.entity';

@Entity('dialogue_record')
@Index('idx_user_id', ['userId'])
@Index('idx_role_id', ['roleId'])
@Index('idx_timestamp', ['timestamp'])
@Index('idx_user_role_timestamp', ['userId', 'roleId', 'timestamp'])
export class DialogueRecord {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({
    type: 'varchar',
    length: 255,
    comment: '用户ID'
  })
  userId: string;

  @Column({
    type: 'varchar',
    length: 255,
    comment: '角色ID（对话目标角色）'
  })
  roleId: string;

  @Column({
    type: 'varchar',
    length: 50,
    comment: '发送者（user/ai）'
  })
  sender: 'user' | 'ai';

  @Column({
    type: 'text',
    comment: '对话内容'
  })
  content: string;

  @Column({
    type: 'varchar',
    length: 50,
    nullable: true,
    comment: '消息类型（text/image/audio等）'
  })
  messageType?: string;

  @Column({
    type: 'varchar',
    length: 500,
    nullable: true,
    comment: '消息元数据（JSON格式，存储额外信息）'
  })
  metadata?: string;

  @Column({
    type: 'boolean',
    default: false,
    comment: '是否已读'
  })
  isRead: boolean;

  @CreateDateColumn({
    type: 'timestamp',
    comment: '创建时间'
  })
  timestamp: Date;

  // 构造函数提供默认值以满足TypeScript严格检查
  constructor() {
    this.id = 0;
    this.userId = '';
    this.roleId = '';
    this.sender = 'user';
    this.content = '';
    this.isRead = false;
    this.timestamp = new Date();
  }

  // 获取消息元数据的JSON对象
  getMetadata(): Record<string, any> {
    if (!this.metadata || this.metadata === '') {
      return {};
    }
    try {
      return JSON.parse(this.metadata);
    } catch (error) {
      console.error('Failed to parse metadata:', error);
      return {};
    }
  }

  // 设置消息元数据的JSON字符串
  setMetadata(metadata: Record<string, any>): void {
    this.metadata = JSON.stringify(metadata);
  }

  // 设置消息为已读
  markAsRead(): void {
    this.isRead = true;
  }

  // 检查消息是否为AI回复
  isAIResponse(): boolean {
    return this.sender === 'ai';
  }

  // 检查消息是否为用户发送
  isUserMessage(): boolean {
    return this.sender === 'user';
  }

  // 验证对话记录的有效性
  validate(): boolean {
    return (
      this.userId !== undefined &&
      this.userId !== '' &&
      this.roleId !== undefined &&
      this.roleId !== '' &&
      this.sender !== undefined &&
      (this.sender === 'user' || this.sender === 'ai') &&
      this.content !== undefined &&
      this.content !== '' &&
      typeof this.content === 'string' &&
      this.content.trim().length > 0
    );
  }

  // 获取简化的对话数据
  toPlainObject(): {
    id: number;
    userId: string;
    roleId: string;
    sender: 'user' | 'ai';
    content: string;
    messageType?: string;
    metadata?: Record<string, any>;
    isRead: boolean;
    timestamp: Date;
  } {
    return {
      id: this.id,
      userId: this.userId,
      roleId: this.roleId,
      sender: this.sender,
      content: this.content,
      messageType: this.messageType,
      metadata: this.getMetadata(),
      isRead: this.isRead,
      timestamp: this.timestamp,
    };
  }
}