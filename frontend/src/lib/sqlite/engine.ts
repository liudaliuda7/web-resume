import { execSQL, queryAll, queryOne, runSQL } from './index';
import type { OperationMessage } from '@/types/collaboration';

export interface LocalResume {
  id: string;
  server_id: number | null;
  title: string;
  data_json: string;
  template_config_json: string | null;
  is_dirty: number;
  created_at: string;
  updated_at: string;
  last_synced_at: string | null;
  lamport_clock: number;
}

export interface LocalOperationLog {
  id: number;
  operation_id: string;
  resume_id: string;
  type: string;
  section: string | null;
  item_id: string | null;
  field: string | null;
  value_json: string | null;
  after_item_id: string | null;
  index_val: number | null;
  locale: string | null;
  timestamp: number;
  lamport_timestamp: number;
  client_id: string;
  synced: number;
  created_at: string;
}

export interface LocalSyncState {
  resume_id: string;
  last_synced_lamport: number;
  last_synced_operation_id: string | null;
  server_version: number;
  sync_status: string;
}

// --- Resume CRUD ---

export function upsertResume(resume: Omit<LocalResume, 'created_at'> & { created_at?: string }): void {
  const now = new Date().toISOString();
  execSQL(
    `INSERT OR REPLACE INTO resumes (id, server_id, title, data_json, template_config_json, is_dirty, created_at, updated_at, last_synced_at, lamport_clock)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      resume.id,
      resume.server_id,
      resume.title,
      resume.data_json,
      resume.template_config_json,
      resume.is_dirty,
      resume.created_at || now,
      resume.updated_at,
      resume.last_synced_at,
      resume.lamport_clock,
    ]
  );
}

export function getResume(id: string): LocalResume | null {
  return queryOne<LocalResume>('SELECT * FROM resumes WHERE id = ?', [id]);
}

export function getResumeByServerId(serverId: number): LocalResume | null {
  return queryOne<LocalResume>('SELECT * FROM resumes WHERE server_id = ?', [serverId]);
}

export function getAllResumes(): LocalResume[] {
  return queryAll<LocalResume>('SELECT * FROM resumes ORDER BY updated_at DESC');
}

export function updateResumeData(id: string, dataJson: string, updatedAt: string): void {
  execSQL(
    'UPDATE resumes SET data_json = ?, updated_at = ?, is_dirty = 1 WHERE id = ?',
    [dataJson, updatedAt, id]
  );
}

export function markResumeSynced(id: string, syncedAt: string): void {
  execSQL(
    'UPDATE resumes SET is_dirty = 0, last_synced_at = ? WHERE id = ?',
    [syncedAt, id]
  );
}

export function updateResumeLamport(id: string, lamport: number): void {
  execSQL('UPDATE resumes SET lamport_clock = ? WHERE id = ?', [lamport, id]);
}

export function deleteResume(id: string): void {
  execSQL('DELETE FROM operation_log WHERE resume_id = ?', [id]);
  execSQL('DELETE FROM sync_state WHERE resume_id = ?', [id]);
  execSQL('DELETE FROM resumes WHERE id = ?', [id]);
}

// --- Operation Log ---

export function appendOperation(resumeId: string, op: OperationMessage): void {
  const now = new Date().toISOString();
  execSQL(
    `INSERT OR IGNORE INTO operation_log
     (operation_id, resume_id, type, section, item_id, field, value_json, after_item_id, index_val, locale, timestamp, lamport_timestamp, client_id, synced, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`,
    [
      op.operationId,
      resumeId,
      op.type,
      op.section || null,
      op.itemId || null,
      op.field || null,
      op.value !== undefined ? JSON.stringify(op.value) : null,
      op.afterItemId || null,
      op.index ?? null,
      op.locale || null,
      op.timestamp,
      op.lamportTimestamp,
      op.clientId,
      now,
    ]
  );
}

export function getUnsyncedOperations(resumeId: string): LocalOperationLog[] {
  return queryAll<LocalOperationLog>(
    'SELECT * FROM operation_log WHERE resume_id = ? AND synced = 0 ORDER BY lamport_timestamp ASC',
    [resumeId]
  );
}

export function markOperationsSynced(operationIds: string[]): void {
  if (operationIds.length === 0) return;
  const placeholders = operationIds.map(() => '?').join(',');
  execSQL(
    `UPDATE operation_log SET synced = 1 WHERE operation_id IN (${placeholders})`,
    operationIds
  );
}

export function markOperationConflictResolved(operationId: string): void {
  execSQL('UPDATE operation_log SET synced = 2 WHERE operation_id = ?', [operationId]);
}

export function getUnsyncedCount(resumeId: string): number {
  const row = queryOne<{ cnt: number }>(
    'SELECT COUNT(*) as cnt FROM operation_log WHERE resume_id = ? AND synced = 0',
    [resumeId]
  );
  return row?.cnt ?? 0;
}

export function purgeOldSyncedOps(resumeId: string, olderThanDays: number = 7): void {
  const cutoff = new Date(Date.now() - olderThanDays * 86400000).toISOString();
  execSQL(
    'DELETE FROM operation_log WHERE resume_id = ? AND synced = 1 AND created_at < ?',
    [resumeId, cutoff]
  );
}

// --- Sync State ---

export function getSyncState(resumeId: string): LocalSyncState | null {
  return queryOne<LocalSyncState>('SELECT * FROM sync_state WHERE resume_id = ?', [resumeId]);
}

export function upsertSyncState(state: LocalSyncState): void {
  execSQL(
    `INSERT OR REPLACE INTO sync_state (resume_id, last_synced_lamport, last_synced_operation_id, server_version, sync_status)
     VALUES (?, ?, ?, ?, ?)`,
    [
      state.resume_id,
      state.last_synced_lamport,
      state.last_synced_operation_id,
      state.server_version,
      state.sync_status,
    ]
  );
}

export function updateSyncCursor(resumeId: string, lamport: number, lastOpId?: string): void {
  execSQL(
    `INSERT OR REPLACE INTO sync_state (resume_id, last_synced_lamport, last_synced_operation_id, server_version, sync_status)
     VALUES (?, ?, ?, COALESCE((SELECT server_version FROM sync_state WHERE resume_id = ?), 0), 'idle')`,
    [resumeId, lamport, lastOpId || null, resumeId]
  );
}

export function setSyncStatus(resumeId: string, status: string): void {
  execSQL(
    `UPDATE sync_state SET sync_status = ? WHERE resume_id = ?`,
    [status, resumeId]
  );
}

// --- KV Store (for Lamport clock, clientId, etc.) ---

export function kvSet(key: string, value: string): void {
  execSQL('INSERT OR REPLACE INTO kv_store (key, value) VALUES (?, ?)', [key, value]);
}

export function kvGet(key: string): string | null {
  const row = queryOne<{ value: string }>('SELECT value FROM kv_store WHERE key = ?', [key]);
  return row?.value ?? null;
}
