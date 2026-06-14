import { execSQL, queryOne } from './index';

const SCHEMA_VERSION = 1;

const MIGRATIONS: Record<number, string[]> = {
  1: [
    `CREATE TABLE IF NOT EXISTS resumes (
      id TEXT PRIMARY KEY,
      server_id INTEGER,
      title TEXT NOT NULL,
      data_json TEXT NOT NULL,
      template_config_json TEXT,
      is_dirty INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      last_synced_at TEXT,
      lamport_clock INTEGER DEFAULT 0
    )`,
    `CREATE TABLE IF NOT EXISTS operation_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      operation_id TEXT NOT NULL UNIQUE,
      resume_id TEXT NOT NULL,
      type TEXT NOT NULL,
      section TEXT,
      item_id TEXT,
      field TEXT,
      value_json TEXT,
      after_item_id TEXT,
      index_val INTEGER,
      locale TEXT,
      timestamp INTEGER NOT NULL,
      lamport_timestamp INTEGER NOT NULL,
      client_id TEXT NOT NULL,
      synced INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    )`,
    `CREATE INDEX IF NOT EXISTS idx_oplog_unsynced ON operation_log(resume_id, synced, lamport_timestamp)`,
    `CREATE INDEX IF NOT EXISTS idx_oplog_operation_id ON operation_log(operation_id)`,
    `CREATE TABLE IF NOT EXISTS sync_state (
      resume_id TEXT PRIMARY KEY,
      last_synced_lamport INTEGER DEFAULT 0,
      last_synced_operation_id TEXT,
      server_version INTEGER DEFAULT 0,
      sync_status TEXT DEFAULT 'idle'
    )`,
    `CREATE TABLE IF NOT EXISTS kv_store (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS schema_version (
      version INTEGER PRIMARY KEY
    )`,
    `INSERT OR REPLACE INTO schema_version (version) VALUES (1)`,
  ],
};

export function getCurrentVersion(): number {
  try {
    const row = queryOne<{ version: number }>('SELECT version FROM schema_version LIMIT 1');
    return row?.version ?? 0;
  } catch {
    return 0;
  }
}

export function runMigrations(): void {
  const current = getCurrentVersion();

  for (let v = current + 1; v <= SCHEMA_VERSION; v++) {
    const statements = MIGRATIONS[v];
    if (!statements) continue;

    for (const sql of statements) {
      execSQL(sql);
    }
  }
}
