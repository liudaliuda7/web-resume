import type { OperationMessage } from '@/types/collaboration';
import {
  appendOperation,
  getUnsyncedOperations,
  markOperationsSynced,
  markOperationConflictResolved,
  getUnsyncedCount,
  purgeOldSyncedOps,
  LocalOperationLog,
} from '@/lib/sqlite/engine';

export function persistOperation(resumeId: string, op: OperationMessage): void {
  appendOperation(resumeId, op);
}

export function getUnsynced(resumeId: string): OperationMessage[] {
  const rows = getUnsyncedOperations(resumeId);
  return rows.map(rowToOperation);
}

export function getPendingCount(resumeId: string): number {
  return getUnsyncedCount(resumeId);
}

export function markSynced(operationIds: string[]): void {
  markOperationsSynced(operationIds);
}

export function markConflictResolved(operationId: string): void {
  markOperationConflictResolved(operationId);
}

export function purgeOldOperations(resumeId: string, days: number = 7): void {
  purgeOldSyncedOps(resumeId, days);
}

function rowToOperation(row: LocalOperationLog): OperationMessage {
  return {
    operationId: row.operation_id,
    type: row.type as OperationMessage['type'],
    section: row.section || '',
    itemId: row.item_id || undefined,
    field: row.field || undefined,
    value: row.value_json ? JSON.parse(row.value_json) : undefined,
    afterItemId: row.after_item_id || undefined,
    index: row.index_val ?? undefined,
    locale: row.locale || undefined,
    timestamp: row.timestamp,
    lamportTimestamp: row.lamport_timestamp,
    clientId: row.client_id,
  };
}
