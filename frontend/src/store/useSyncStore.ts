import { create } from 'zustand';

interface SyncStatus {
  pendingCount: number;
  status: 'idle' | 'syncing' | 'error' | 'offline';
  lastSyncedAt: number | null;
  errorMessage: string | null;
}

interface SyncState {
  syncs: Record<string, SyncStatus>;
  getSync: (resumeId: string) => SyncStatus;
  setStatus: (resumeId: string, status: SyncStatus['status']) => void;
  setPendingCount: (resumeId: string, count: number) => void;
  setError: (resumeId: string, message: string) => void;
  markSynced: (resumeId: string) => void;
}

const DEFAULT_SYNC: SyncStatus = {
  pendingCount: 0,
  status: 'idle',
  lastSyncedAt: null,
  errorMessage: null,
};

export const useSyncStore = create<SyncState>((set, get) => ({
  syncs: {},

  getSync: (resumeId) => {
    return get().syncs[resumeId] || DEFAULT_SYNC;
  },

  setStatus: (resumeId, status) => {
    set((state) => ({
      syncs: {
        ...state.syncs,
        [resumeId]: { ...(state.syncs[resumeId] || DEFAULT_SYNC), status, errorMessage: null },
      },
    }));
  },

  setPendingCount: (resumeId, count) => {
    set((state) => ({
      syncs: {
        ...state.syncs,
        [resumeId]: { ...(state.syncs[resumeId] || DEFAULT_SYNC), pendingCount: count },
      },
    }));
  },

  setError: (resumeId, message) => {
    set((state) => ({
      syncs: {
        ...state.syncs,
        [resumeId]: { ...(state.syncs[resumeId] || DEFAULT_SYNC), status: 'error', errorMessage: message },
      },
    }));
  },

  markSynced: (resumeId) => {
    set((state) => ({
      syncs: {
        ...state.syncs,
        [resumeId]: {
          ...(state.syncs[resumeId] || DEFAULT_SYNC),
          status: 'idle',
          pendingCount: 0,
          lastSyncedAt: Date.now(),
          errorMessage: null,
        },
      },
    }));
  },
}));
