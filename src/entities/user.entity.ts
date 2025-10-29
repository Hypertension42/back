import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  BeforeInsert,
  BeforeUpdate,
} from 'typeorm';

@Entity('user')
export class User {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({
    type: 'varchar',
    length: 255,
    unique: true,
    comment: '用户唯一标识'
  })
  userId: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: '当前选择的角色ID'
  })
  activeRoleId: string;

  @Column({
    type: 'text',
    nullable: true,
    comment: '角色配置信息（JSON格式）'
  })
  roleConfigs: string;

  @Column({
    type: 'boolean',
    default: true,
    comment: '用户状态（true-活跃，false-禁用）'
  })
  isActive: boolean;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: '用户昵称'
  })
  nickname?: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: '用户邮箱'
  })
  email?: string;

  @CreateDateColumn({
    type: 'timestamp',
    comment: '创建时间'
  })
  createdAt: Date;

  @UpdateDateColumn({
    type: 'timestamp',
    comment: '更新时间'
  })
  updatedAt: Date;

  // 构造函数提供默认值以满足TypeScript严格检查
  constructor() {
    this.id = 0;
    this.userId = '';
    this.activeRoleId = '';
    this.roleConfigs = '';
    this.isActive = true;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  // 获取角色配置的JSON对象
  getRoleConfigs(): Array<{
    id: string;
    name: string;
    avatarUrl?: string;
  }> {
    if (!this.roleConfigs) {
      return [];
    }
    try {
      return JSON.parse(this.roleConfigs);
    } catch (error) {
      console.error('Failed to parse roleConfigs:', error);
      return [];
    }
  }

  // 设置角色配置的JSON字符串
  setRoleConfigs(configs: Array<{
    id: string;
    name: string;
    avatarUrl?: string;
  }>): void {
    this.roleConfigs = JSON.stringify(configs);
  }

  // 添加角色配置
  addRoleConfig(config: {
    id: string;
    name: string;
    avatarUrl?: string;
  }): boolean {
    const currentConfigs = this.getRoleConfigs();

    // 检查是否已存在相同ID的角色
    if (currentConfigs.some(c => c.id === config.id)) {
      return false;
    }

    // 最多只允许存储2个角色配置
    if (currentConfigs.length >= 2) {
      return false;
    }

    currentConfigs.push(config);
    this.setRoleConfigs(currentConfigs);
    return true;
  }

  // 更新角色配置
  updateRoleConfig(id: string, updates: Partial<{
    name: string;
    avatarUrl?: string;
  }>): boolean {
    const currentConfigs = this.getRoleConfigs();
    const index = currentConfigs.findIndex(c => c.id === id);

    if (index === -1) {
      return false;
    }

    currentConfigs[index] = {
      ...currentConfigs[index],
      ...updates,
    };

    this.setRoleConfigs(currentConfigs);
    return true;
  }

  // 删除角色配置
  removeRoleConfig(id: string): boolean {
    const currentConfigs = this.getRoleConfigs();
    const initialLength = currentConfigs.length;

    const filteredConfigs = currentConfigs.filter(c => c.id !== id);

    if (filteredConfigs.length === initialLength) {
      return false; // 未找到要删除的角色
    }

    this.setRoleConfigs(filteredConfigs);
    return true;
  }

  // 验证角色配置格式
  validateRoleConfigs(): boolean {
    try {
      const configs = this.getRoleConfigs();

      return configs.every(config => {
        return config?.id !== undefined &&
               config?.name !== undefined &&
               typeof config.id === 'string' &&
               typeof config.name === 'string';
      });
    } catch (error) {
      return false;
    }
  }
}