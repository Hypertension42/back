import { registerAs } from '@nestjs/config';

export interface AppConfiguration {
  // 应用配置
  name: string;
  version: string;
  environment: string;

  // 服务器配置
  server: {
    port: number;
    host: string;
    timeout: number;
  };

  // CORS配置
  cors: {
    origin: string[];
    credentials: boolean;
  };

  // API密钥配置
  api: {
    // AI API密钥 - 必须从环境变量读取
    apiKey: string;
    // API调用配置
    timeout: number;
    retryAttempts: number;
    retryDelay: number;
  };

  // 数据库配置
  database: {
    host: string;
    port: number;
    username: string;
    password: string;
    database: string;
    synchronize: boolean;
    logging: boolean;
  };

  // 缓存配置
  cache: {
    ttl: number;
    max: number;
  };

  // 日志配置
  logging: {
    level: string;
    enableConsole: boolean;
    enableFile: boolean;
  };

  // AI配置
  ai: {
    // AI对话配置
    maxResponseLength: number;
    temperature: number;
    topP: number;
    presencePenalty: number;
    frequencyPenalty: number;
  };

  // 安全配置
  security: {
    rateLimit: {
      windowMs: number;
      max: number;
    };
    jwt: {
      secret: string;
      expiresIn: string;
    };
  };
}

// Helper function to safely parse environment variables
function safeParseInt(value: string | undefined, defaultValue: number): number {
  const parsed = parseInt(value || '', 10);
  return isNaN(parsed) ? defaultValue : parsed;
}

function safeParseFloat(value: string | undefined, defaultValue: number): number {
  const parsed = parseFloat(value || '');
  return isNaN(parsed) ? defaultValue : parsed;
}

function safeParseBool(value: string | undefined, defaultValue: boolean): boolean {
  if (value === undefined) return defaultValue;
  if (typeof value === 'boolean') return value;
  return value.toLowerCase() === 'true';
}

export default registerAs('app', (): AppConfiguration => ({
  // 应用配置
  name: process.env.APP_NAME || 'AI Chat Service',
  version: process.env.APP_VERSION || '1.0.0',
  environment: process.env.NODE_ENV || 'development',

  // 服务器配置
  server: {
    port: safeParseInt(process.env.PORT, 3000),
    host: process.env.HOST || 'localhost',
    timeout: safeParseInt(process.env.SERVER_TIMEOUT, 30000),
  },

  // CORS配置
  cors: {
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : ['*'],
    credentials: safeParseBool(process.env.CORS_CREDENTIALS, true),
  },

  // API密钥配置
  api: {
    // AI API密钥 - 必须从环境变量读取
    apiKey: process.env.AI_API_KEY || '',
    // API调用配置
    timeout: safeParseInt(process.env.API_TIMEOUT, 15000),
    retryAttempts: safeParseInt(process.env.API_RETRY_ATTEMPTS, 3),
    retryDelay: safeParseInt(process.env.API_RETRY_DELAY, 1000),
  },

  // 数据库配置
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: safeParseInt(process.env.DB_PORT, 3306),
    username: process.env.DB_USERNAME || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_DATABASE || 'ai_chat_service',
    synchronize: safeParseBool(process.env.DB_SYNCHRONIZE, false),
    logging: safeParseBool(process.env.DB_LOGGING, false),
  },

  // 缓存配置
  cache: {
    ttl: safeParseInt(process.env.CACHE_TTL, 300),
    max: safeParseInt(process.env.CACHE_MAX, 1000),
  },

  // 日志配置
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    enableConsole: safeParseBool(process.env.LOG_CONSOLE, true),
    enableFile: safeParseBool(process.env.LOG_FILE, false),
  },

  // AI配置
  ai: {
    // AI对话配置
    maxResponseLength: safeParseInt(process.env.AI_MAX_RESPONSE_LENGTH, 500),
    temperature: safeParseFloat(process.env.AI_TEMPERATURE, 0.7),
    topP: safeParseFloat(process.env.AI_TOP_P, 0.9),
    presencePenalty: safeParseFloat(process.env.AI_PRESENCE_PENALTY, 0.0),
    frequencyPenalty: safeParseFloat(process.env.AI_FREQUENCY_PENALTY, 0.0),
  },

  // 安全配置
  security: {
    rateLimit: {
      windowMs: safeParseInt(process.env.RATE_LIMIT_WINDOW, 900000), // 15分钟
      max: safeParseInt(process.env.RATE_LIMIT_MAX, 100), // 每窗口最大请求数
    },
    jwt: {
      secret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
      expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    },
  },
}));