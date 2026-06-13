import { v4 as uuidv4 } from 'uuid';
import { OperationMessage } from '@/types/collaboration';
import { lamportClock } from './lamportClock';

export function createUpdateFieldOp(section: string, field: string, value: unknown, locale?: string): OperationMessage {
  return {
    operationId: uuidv4(),
    type: 'UPDATE_FIELD',
    section,
    field,
    value,
    locale,
    timestamp: Date.now(),
    lamportTimestamp: lamportClock.tick(),
    clientId: lamportClock.clientId,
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
    lamportTimestamp: lamportClock.tick(),
    clientId: lamportClock.clientId,
  };
}

export function createRemoveItemOp(section: string, itemId: string): OperationMessage {
  return {
    operationId: uuidv4(),
    type: 'REMOVE_ITEM',
    section,
    itemId,
    timestamp: Date.now(),
    lamportTimestamp: lamportClock.tick(),
    clientId: lamportClock.clientId,
  };
}

export function createUpdateItemOp(section: string, itemId: string, field: string, value: unknown, locale?: string): OperationMessage {
  return {
    operationId: uuidv4(),
    type: 'UPDATE_ITEM',
    section,
    itemId,
    field,
    value,
    locale,
    timestamp: Date.now(),
    lamportTimestamp: lamportClock.tick(),
    clientId: lamportClock.clientId,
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
    lamportTimestamp: lamportClock.tick(),
    clientId: lamportClock.clientId,
  };
}
