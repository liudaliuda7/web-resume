import { create } from 'zustand';

interface NetworkState {
  isOnline: boolean;
  lastOnlineAt: number | null;
  setOnline: (online: boolean) => void;
}

export const useNetworkStore = create<NetworkState>((set) => ({
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  lastOnlineAt: null,

  setOnline: (online: boolean) => {
    set((state) => ({
      isOnline: online,
      lastOnlineAt: online ? Date.now() : state.lastOnlineAt,
    }));
  },
}));
