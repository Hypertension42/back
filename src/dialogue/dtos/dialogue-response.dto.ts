export interface DialogueResponse {
  status: 'success';
  message: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

export interface DialogueError {
  status: 'error';
  message: string;
  timestamp: Date;
}

export interface DialogueHistoryResponse {
  records: DialogueRecord[];
  total: number;
  page: number;
  limit: number;
}

export interface DialogueRecord {
  id: number;
  userId: string;
  roleId: string;
  sender: 'user' | 'ai';
  content: string;
  messageType?: string;
  metadata?: Record<string, any>;
  isRead: boolean;
  timestamp: Date;
}