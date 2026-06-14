import { useNetworkStore } from '@/store/useNetworkStore';
import { useSyncStore } from '@/store/useSyncStore';
import { useResumeStore } from '@/store/useResumeStore';
import * as oplogPersistence from '@/lib/persistence/oplogPersistence';
import * as syncStatePersistence from '@/lib/persistence/syncStatePersistence';
import { resolveSync } from './conflictResolver';
import { lamportClock } from '@/lib/lamportClock';
import api from '@/lib/api';

let syncInterval: ReturnType<typeof setInterval> | null = null;
let isSyncing = false;

export function startSyncManager(): () => void {
  const unsubNetwork = useNetworkStore.subscribe((state, prev) => {
    if (state.isOnline && !prev.isOnline) {
      triggerSync();
    }
  });

  syncInterval = setInterval(() => {
    if (useNetworkStore.getState().isOnline) {
      triggerSync();
    }
  }, 10000);

  if (typeof window !== 'undefined') {
    window.addEventListener('sw-trigger-sync', triggerSync);
  }

  return () => {
    unsubNetwork();
    if (syncInterval) {
      clearInterval(syncInterval);
      syncInterval = null;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('sw-trigger-sync', triggerSync);
    }
  };
}

export async function triggerSync(): Promise<void> {
  if (isSyncing) return;
  if (!useNetworkStore.getState().isOnline) return;

  const resumeId = useResumeStore.getState().currentResumeId;
  if (!resumeId) return;

  const resumeIdStr = String(resumeId);
  const pendingOps = oplogPersistence.getUnsynced(resumeIdStr);

  if (pendingOps.length === 0) {
    useSyncStore.getState().setPendingCount(resumeIdStr, 0);
    return;
  }

  isSyncing = true;
  useSyncStore.getState().setStatus(resumeIdStr, 'syncing');
  useSyncStore.getState().setPendingCount(resumeIdStr, pendingOps.length);

  try {
    const cursor = syncStatePersistence.getCursor(resumeIdStr);

    const response = await api.post(`/resumes/${resumeId}/sync`, {
      clientId: lamportClock.clientId,
      lastSyncedLamport: cursor.lastSyncedLamport,
      operations: pendingOps,
    });

    await resolveSync(resumeIdStr, response.data);
    useSyncStore.getState().markSynced(resumeIdStr);
  } catch (err: any) {
    const message = err?.response?.data?.message || err?.message || 'Sync failed';
    useSyncStore.getState().setError(resumeIdStr, message);
  } finally {
    isSyncing = false;
  }
}
