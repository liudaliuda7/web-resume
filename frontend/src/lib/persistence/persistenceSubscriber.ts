import { useResumeStore } from '@/store/useResumeStore';
import { persistResumeData, saveResume, loadResumeByServerId } from '@/lib/persistence/resumePersistence';

let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let unsubscribe: (() => void) | null = null;

export function startPersistenceSubscriber(): () => void {
  unsubscribe = useResumeStore.subscribe((state, prev) => {
    if (!state.currentResumeId) return;
    if (!state.isDirty && prev.isDirty === state.isDirty) return;

    const localId = String(state.currentResumeId);

    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      try {
        persistResumeData(localId, state.data);
      } catch (e) {
        console.error('[Persistence] Failed to write resume to SQLite:', e);
      }
    }, 500);
  });

  if (typeof window !== 'undefined') {
    window.addEventListener('beforeunload', flush);
  }

  return () => {
    if (unsubscribe) {
      unsubscribe();
      unsubscribe = null;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('beforeunload', flush);
    }
  };
}

function flush(): void {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }

  const state = useResumeStore.getState();
  if (!state.currentResumeId || !state.isDirty) return;

  try {
    persistResumeData(String(state.currentResumeId), state.data);
  } catch (e) {
    console.error('[Persistence] Flush failed:', e);
  }
}

export async function hydrateFromSqlite(): Promise<boolean> {
  const state = useResumeStore.getState();
  if (!state.currentResumeId) return false;

  const persisted = loadResumeByServerId(state.currentResumeId);
  if (!persisted) return false;

  state.setResumeData(persisted.data, persisted.serverId ?? undefined, persisted.title);
  return true;
}

export function ensureResumeInSqlite(serverId: number, title: string, data: any, templateConfig: any): void {
  const existing = loadResumeByServerId(serverId);
  if (existing) return;

  saveResume(
    String(serverId),
    serverId,
    title,
    data,
    templateConfig,
    false
  );
}
