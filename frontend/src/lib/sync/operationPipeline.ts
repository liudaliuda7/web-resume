import type { OperationMessage } from '@/types/collaboration';
import { persistOperation } from '@/lib/persistence/oplogPersistence';
import { useNetworkStore } from '@/store/useNetworkStore';
import { kvSet, kvGet } from '@/lib/sqlite/engine';
import { lamportClock } from '@/lib/lamportClock';

type LiveSender = (op: OperationMessage) => void;

let liveSender: LiveSender | null = null;
let isWsConnected = false;

export function setLiveSender(sender: LiveSender | null): void {
  liveSender = sender;
}

export function setWsConnected(connected: boolean): void {
  isWsConnected = connected;
}

export function dispatch(resumeId: string, op: OperationMessage): void {
  persistOperation(resumeId, op);

  const isOnline = useNetworkStore.getState().isOnline;
  if (isOnline && isWsConnected && liveSender) {
    liveSender(op);
  } else {
    requestBackgroundSync();
  }

  persistLamportClock();
}

export function persistLamportClock(): void {
  const state = lamportClock.persist();
  kvSet('lamport_state', JSON.stringify(state));
}

export function restoreLamportClock(): void {
  const raw = kvGet('lamport_state');
  if (raw) {
    try {
      const state = JSON.parse(raw);
      lamportClock.restore(state);
    } catch {
      // ignore corrupt state
    }
  }
}

function requestBackgroundSync(): void {
  if ('serviceWorker' in navigator && 'SyncManager' in window) {
    navigator.serviceWorker.ready.then((reg) => {
      (reg as any).sync?.register('sync-operations').catch(() => {
        // Background Sync not available, will sync on reconnect
      });
    });
  }
}
