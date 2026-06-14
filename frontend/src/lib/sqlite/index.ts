/* eslint-disable @typescript-eslint/no-explicit-any */

let db: any = null;
let sqlite3: any = null;
let initPromise: Promise<any> | null = null;

export async function initDatabase(): Promise<any> {
  if (db) return db;
  if (initPromise) return initPromise;

  initPromise = doInit();
  return initPromise;
}

async function doInit(): Promise<any> {
  const sqlite3InitModule = (await import('@sqlite.org/sqlite-wasm')).default;
  sqlite3 = await sqlite3InitModule();

  const hasOPFS = 'opfs' in sqlite3 && sqlite3.opfs;

  if (hasOPFS) {
    db = new sqlite3.oo1.OpfsDb('/resume-editor.db', 'cw');
  } else {
    db = new sqlite3.oo1.JsStorageDb('local', 'cw');
  }

  return db;
}

export function getDatabase(): any {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

export function execSQL(sql: string, params?: unknown[]): void {
  const database = getDatabase();
  if (params && params.length > 0) {
    database.exec({ sql, bind: params });
  } else {
    database.exec(sql);
  }
}

export function queryAll<T = Record<string, unknown>>(sql: string, params?: unknown[]): T[] {
  const database = getDatabase();
  const results: T[] = [];
  database.exec({
    sql,
    bind: params || [],
    rowMode: 'object',
    callback: (row: any) => {
      results.push(row as T);
    },
  });
  return results;
}

export function queryOne<T = Record<string, unknown>>(sql: string, params?: unknown[]): T | null {
  const results = queryAll<T>(sql, params);
  return results.length > 0 ? results[0] : null;
}

export function runSQL(sql: string, params?: unknown[]): { changes: number; lastInsertRowId: number } {
  const database = getDatabase();
  database.exec({ sql, bind: params || [] });
  return {
    changes: database.changes(),
    lastInsertRowId: 0,
  };
}

export function getStorageType(): 'opfs' | 'localstorage' {
  if (!sqlite3) return 'localstorage';
  return ('opfs' in sqlite3 && sqlite3.opfs) ? 'opfs' : 'localstorage';
}
