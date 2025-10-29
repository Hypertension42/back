# AI对话基础服务

一个基于NestJS + TypeScript + MySQL的完整AI对话基础服务。

## 🚀 项目概述

AI对话基础服务是一个功能完整的对话系统，提供用户角色管理、AI对话交互、对话历史记录等功能。该项目使用现代技术栈构建，具有良好的可扩展性和维护性。

## 🏗️ 技术架构

### 核心技术
- **NestJS**: 基于Node.js的渐进式框架，提供强大的依赖注入和模块化架构
- **TypeScript**: 提供类型安全和更好的开发体验
- **MySQL**: 关系型数据库，用于持久化用户和对话数据
- **TypeORM**: ORM工具，简化数据库操作

### 项目结构
```
ai-chat-service/
├── src/
│   ├── config/
│   │   └── configuration.ts          # 配置管理
│   ├── entities/
│   │   ├── user.entity.ts            # 用户实体
│   │   └── dialogue-record.entity.ts # 对话记录实体
│   ├── api-connector/
│   │   ├── ai-chat.service.ts        # AI服务
│   │   └── api-connector.module.ts   # API连接器模块
│   ├── dialogue/
│   │   ├── dialogue.controller.ts    # 对话控制器
│   │   ├── dialogue.service.ts       # 对话服务
│   │   ├── dtos/                     # DTO定义
│   │   │   ├── set-role-config.dto.ts
│   │   │   ├── dialogue-message.dto.ts
│   │   │   └── dialogue-response.dto.ts
│   │   └── dialogue.module.ts        # 对话模块
│   ├── health.controller.ts          # 健康检查控制器
│   └── main.ts                       # 应用入口
├── database/
│   └── init.sql                      # 数据库初始化脚本
├── .env.example                      # 环境变量示例
├── package.json                      # 项目依赖
├── tsconfig.json                     # TypeScript配置
└── PROJECT_SUMMARY.md                # 项目完成总结
```

## 🌟 核心功能

### 健康检查
- `GET /health` - 系统健康状态检查
- `GET /health/ai-test` - AI服务连接测试

### 对话管理
- **用户角色配置**: `POST /dialogue/config` - 设置用户AI角色
- **AI对话交互**: `POST /dialogue/chat` - 与AI进行对话
- **对话历史**: `GET /dialogue/history/:userId` - 获取对话记录
- **角色配置查询**: `GET /dialogue/config/:userId` - 获取当前角色配置
- **对话清理**: `POST /dialogue/history/clear/:userId` - 清除对话历史
- **使用统计**: `GET /dialogue/statistics/:userId` - 获取角色使用统计

## 安装和配置

1. 安装依赖
   ```bash
   npm install
   ```

2. 创建环境变量文件
   ```bash
   cp .env.example .env
   ```

3. 修改 `.env` 文件中的配置
   ```
   # 必要配置
   DB_USERNAME=your_username
   DB_PASSWORD=your_password

   # API密钥
   AI_API_KEY=your_ai_api_key_here
   ```

4. 创建数据库
   ```sql
   CREATE DATABASE ai_chat_service CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

## 启动项目

```bash
# 开发模式
npm run start:dev

# 生产模式
npm run build
npm run start:prod
```

## API密钥管理

所有敏感信息都通过环境变量管理，确保安全：

- 数据库凭据 (DB_USERNAME, DB_PASSWORD)
- AI API密钥 (AI_API_KEY)
- 其他配置信息

## 模块功能

### 对话管理模块 (DialogueModule)

#### API接口

| 方法 | 路由 | 描述 | 请求体 | 响应 |
|------|------|------|--------|------|
| POST | `/dialogue/config` | 设置角色配置 | `{ userId, activeRoleId }` | `{ status, message, data, timestamp }` |
| POST | `/dialogue/chat` | AI对话交互 | `{ userId, userInput }` | `{ status, message, timestamp, metadata }` |
| GET | `/dialogue/history/:userId` | 获取对话历史 | `?page=1&limit=50&roleId=&sender=` | `{ records, total, page, limit, totalPages }` |
| GET | `/dialogue/config/:userId` | 获取角色配置 | - | `{ status, message, data, timestamp }` |
| POST | `/dialogue/history/clear/:userId` | 清除对话历史 | - | `{ status, message, timestamp }` |
| GET | `/dialogue/statistics/:userId` | 获取角色使用统计 | - | `{ status, message, data, timestamp }` |

#### 业务逻辑

**POST /dialogue/config**
- 更新用户活跃角色ID
- 支持事务处理
- 自动创建新用户（如果不存在）

**POST /dialogue/chat**
- 记录用户消息到DialogueRecord表
- 调用AI服务获取回复
- 记录AI消息到DialogueRecord表
- AI服务失败时抛出异常并返回错误信息

**GET /dialogue/history/:userId**
- 支持分页查询
- 可按角色ID和发送者类型过滤
- 按时间戳降序排列

### API连接器模块 (ApiConnectorModule)
- **AiChatService**: 提供AI对话服务
- **simulateDialogue()**: 模拟AI API调用（1500ms延迟）
- **返回格式**: `{ status: 'success' | 'error', dialogue?: string, message?: string }`

### 健康检查
- **GET /health**: 系统健康检查
- **GET /health/ai-test**: 测试AI对话API

## 使用示例

### 设置角色配置

```bash
curl -X POST "http://localhost:3000/dialogue/config" \
  -H "Content-Type: application/json" \
  -d '{"userId": "user123", "activeRoleId": "assistant"}'
```

### AI对话

```bash
curl -X POST "http://localhost:3000/dialogue/chat" \
  -H "Content-Type: application/json" \
  -d '{"userId": "user123", "userInput": "你好，介绍一下自己"}'
```

### 获取对话历史

```bash
curl "http://localhost:3000/dialogue/history/user123?page=1&limit=20"
```

### 获取角色配置

```bash
curl "http://localhost:3000/dialogue/config/user123"
```

## 错误处理

### 用户不存在
```json
{
  "status": "error",
  "message": "用户 user123 不存在",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 角色未设置
```json
{
  "status": "error",
  "message": "请先设置活跃角色",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### AI服务不可用
```json
{
  "status": "error",
  "message": "AI服务暂不可用，请稍后重试",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 测试API连接器

1. 启动应用
2. 访问健康检查: `GET http://localhost:3000/health`
3. 测试AI对话: `GET http://localhost:3000/health/ai-test?roleId=assistant&message=你好`

## 模块规划

已完成的模块：
- **User Module**: 用户管理
- **Dialogue Module**: 对话记录管理
- **ApiConnector Module**: AI API连接器
- **Config Module**: 配置管理

规划中的模块：
- **Role Module**: 角色权限管理
- **Auth Module**: 身份验证
- **Cache Module**: 缓存管理