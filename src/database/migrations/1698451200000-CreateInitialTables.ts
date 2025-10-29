import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateInitialTables1698451200000 implements MigrationInterface {
  name = 'CreateInitialTables1698451200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 创建用户表
    await queryRunner.query(`
      CREATE TABLE \`user\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`userId\` varchar(255) NOT NULL COMMENT '用户唯一标识',
        \`activeRoleId\` varchar(255) NULL COMMENT '当前选择的角色ID',
        \`roleConfigs\` text NULL COMMENT '角色配置信息（JSON格式）',
        \`isActive\` tinyint(1) NOT NULL DEFAULT 1 COMMENT '用户状态（true-活跃，false-禁用）',
        \`nickname\` varchar(255) NULL COMMENT '用户昵称',
        \`email\` varchar(255) NULL COMMENT '用户邮箱',
        \`createdAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        \`updatedAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`IDX_userId\` (\`userId\`),
        KEY \`IDX_activeRoleId\` (\`activeRoleId\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表'
    `);

    // 创建对话记录表
    await queryRunner.query(`
      CREATE TABLE \`dialogue_record\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`userId\` varchar(255) NOT NULL COMMENT '用户ID',
        \`roleId\` varchar(255) NOT NULL COMMENT '角色ID（对话目标角色）',
        \`sender\` varchar(50) NOT NULL COMMENT '发送者（user/ai）',
        \`content\` text NOT NULL COMMENT '对话内容',
        \`messageType\` varchar(50) NULL COMMENT '消息类型（text/image/audio等）',
        \`metadata\` varchar(500) NULL COMMENT '消息元数据（JSON格式，存储额外信息）',
        \`isRead\` tinyint(1) NOT NULL DEFAULT 0 COMMENT '是否已读',
        \`timestamp\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
        PRIMARY KEY (\`id\`),
        KEY \`IDX_userId\` (\`userId\`),
        KEY \`IDX_roleId\` (\`roleId\`),
        KEY \`IDX_timestamp\` (\`timestamp\`),
        KEY \`IDX_user_role_timestamp\` (\`userId\`, \`roleId\`, \`timestamp\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='对话记录表'
    `);

    // 创建索引
    await queryRunner.query(`
      CREATE INDEX \`IDX_dialogue_user_id\` ON \`dialogue_record\` (\`userId\`);
      CREATE INDEX \`IDX_dialogue_role_id\` ON \`dialogue_record\` (\`roleId\`);
      CREATE INDEX \`IDX_dialogue_timestamp\` ON \`dialogue_record\` (\`timestamp\`);
      CREATE INDEX \`IDX_dialogue_user_role_timestamp\` ON \`dialogue_record\` (\`userId\`, \`roleId\`, \`timestamp\`);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS \`dialogue_record\`');
    await queryRunner.query('DROP TABLE IF EXISTS \`user\`');
  }
}