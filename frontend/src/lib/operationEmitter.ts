import { v4 as uuidv4 } from 'uuid';
import { OperationMessage, OperationType } from '@/types/collaboration';

export function createUpdateFieldOp(section: string, field: string, value: unknown): OperationMessage {
  return {
    operationId: uuidv4(),
    type: 'UPDATE_FIELD',
    section,
    field,
    value,
    timestamp: Date.now(),
  };
}

export function createInsertItemOp(section: string, value: unknown, afterItemId?: string): OperationMessage {
  return {
    operationId: uuidv4(),
    type: 'INSERT_ITEM',
    section,
    value,
    afterItemId,
    timestamp: Date.now(),
  };
}

export function createRemoveItemOp(section: string, itemId: string): OperationMessage {
  return {
    operationId: uuidv4(),
    type: 'REMOVE_ITEM',
    section,
    itemId,
    timestamp: Date.now(),
  };
}

export function createUpdateItemOp(section: string, itemId: string, field: string, value: unknown): OperationMessage {
  return {
    operationId: uuidv4(),
    type: 'UPDATE_ITEM',
    section,
    itemId,
    field,
    value,
    timestamp: Date.now(),
  };
}

export function createReorderItemOp(section: string, itemId: string, index: number): OperationMessage {
  return {
    operationId: uuidv4(),
    type: 'REORDER_ITEM',
    section,
    itemId,
    index,
    timestamp: Date.now(),
  };
}
