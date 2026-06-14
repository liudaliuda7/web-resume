import type { OperationMessage } from '@/types/collaboration';
import { lamportClock } from '@/lib/lamportClock';
import { useResumeStore } from '@/store/useResumeStore';
import * as oplogPersistence from '@/lib/persistence/oplogPersistence';
import * as syncStatePersistence from '@/lib/persistence/syncStatePersistence';
import api from '@/lib/api';

interface SyncResponse {
  accepted: string[];
  rejected: { operationId: string; reason: string; serverLamport: number }[];
  serverLamport: number;
  missedOperations: OperationMessage[] | null;
  fullStateRequired: boolean;
}

export async function resolveSync(resumeId: string, response: SyncResponse): Promise<void> {
  if (response.accepted.length > 0) {
    oplogPersistence.markSynced(response.accepted);
  }

  for (const rejection of response.rejected) {
    oplogPersistence.markConflictResolved(rejection.operationId);
  }

  if (response.missedOperations && response.missedOperations.length > 0) {
    for (const op of response.missedOperations) {
      lamportClock.receive(op.lamportTimestamp);
      useResumeStore.getState().applyRemoteOperation(op);
    }
  }

  if (response.fullStateRequired) {
    try {
      const resp = await api.get(`/resumes/${resumeId}`);
      if (resp.data?.data) {
        useResumeStore.getState().applyFullState(
          typeof resp.data.data === 'string' ? resp.data.data : JSON.stringify(resp.data.data)
        );
      }
    } catch (err) {
      console.error('[Sync] Failed to fetch full state:', err);
    }
  }

  lamportClock.sync(response.serverLamport);
  syncStatePersistence.advanceCursor(resumeId, response.serverLamport);
}
