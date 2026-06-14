import {
  getSyncState,
  upsertSyncState,
  updateSyncCursor,
  setSyncStatus,
  LocalSyncState,
} from '@/lib/sqlite/engine';

export interface SyncCursor {
  resumeId: string;
  lastSyncedLamport: number;
  lastSyncedOperationId: string | null;
  serverVersion: number;
  syncStatus: 'idle' | 'syncing' | 'error';
}

function toSyncCursor(row: LocalSyncState): SyncCursor {
  return {
    resumeId: row.resume_id,
    lastSyncedLamport: row.last_synced_lamport,
    lastSyncedOperationId: row.last_synced_operation_id,
    serverVersion: row.server_version,
    syncStatus: row.sync_status as SyncCursor['syncStatus'],
  };
}

export function getCursor(resumeId: string): SyncCursor {
  const row = getSyncState(resumeId);
  if (row) return toSyncCursor(row);
  return {
    resumeId,
    lastSyncedLamport: 0,
    lastSyncedOperationId: null,
    serverVersion: 0,
    syncStatus: 'idle',
  };
}

export function saveCursor(cursor: SyncCursor): void {
  upsertSyncState({
    resume_id: cursor.resumeId,
    last_synced_lamport: cursor.lastSyncedLamport,
    last_synced_operation_id: cursor.lastSyncedOperationId,
    server_version: cursor.serverVersion,
    sync_status: cursor.syncStatus,
  });
}

export function advanceCursor(resumeId: string, lamport: number, lastOpId?: string): void {
  updateSyncCursor(resumeId, lamport, lastOpId);
}

export function setStatus(resumeId: string, status: SyncCursor['syncStatus']): void {
  setSyncStatus(resumeId, status);
}
