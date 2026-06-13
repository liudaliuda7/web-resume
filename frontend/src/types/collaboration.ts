export interface OperationMessage {
  operationId: string;
  type: OperationType;
  section: string;
  itemId?: string;
  field?: string;
  value?: unknown;
  afterItemId?: string;
  index?: number;
  timestamp: number;
  userId?: string;
  userName?: string;
  lamportTimestamp: number;
  clientId: string;
  locale?: string;
}

export type OperationType =
  | 'UPDATE_FIELD'
  | 'INSERT_ITEM'
  | 'REMOVE_ITEM'
  | 'UPDATE_ITEM'
  | 'REORDER_ITEM'
  | 'INSERT_BLOCK'
  | 'REMOVE_BLOCK'
  | 'REORDER_BLOCK'
  | 'UPDATE_BLOCK_META';

export interface CursorMessage {
  section: string;
  itemId?: string;
  field?: string;
  userId?: string;
  userName?: string;
  color?: string;
}

export interface PresenceMessage {
  type: 'JOIN' | 'LEAVE' | 'CURSOR';
  userId: string;
  userName?: string;
  email: string;
  role?: string;
  color?: string;
  cursor?: CursorMessage;
  activeUsers?: SessionUser[];
}

export interface SessionUser {
  userId: string;
  userName: string;
  email: string;
  role: string;
  color: string;
}

export interface CollaboratorInfo {
  id: number;
  userId: number;
  email: string;
  name: string;
  role: 'VIEWER' | 'EDITOR';
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED';
  invitedAt: string;
  acceptedAt?: string;
}
