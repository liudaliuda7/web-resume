import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import api from '@/lib/api';
import {
  GraphStatus,
  SkillNetworkData,
  CareerPathData,
  CareerTransition,
  SkillGapData,
  PeerComparisonData,
} from '@/types/insights';

interface InsightsState {
  status: GraphStatus | null;
  statusLoading: boolean;

  skillNetwork: SkillNetworkData | null;
  skillNetworkLoading: boolean;

  careerPath: CareerPathData | null;
  careerPathLoading: boolean;
  transitions: CareerTransition[];
  transitionsLoading: boolean;

  skillGaps: SkillGapData | null;
  skillGapsLoading: boolean;

  peerComparison: PeerComparisonData | null;
  peerComparisonLoading: boolean;

  fetchStatus: () => Promise<void>;
  optIn: () => Promise<void>;
  optOut: () => Promise<void>;
  triggerSync: () => Promise<void>;
  fetchSkillNetwork: () => Promise<void>;
  fetchCareerPath: (from: string, to: string) => Promise<void>;
  fetchTransitions: (position: string) => Promise<void>;
  fetchSkillGaps: (target: string) => Promise<void>;
  fetchPeerComparison: () => Promise<void>;
  contributePublic: () => Promise<void>;
  withdrawPublic: () => Promise<void>;
}

export const useInsightsStore = create<InsightsState>()(
  immer((set) => ({
    status: null,
    statusLoading: false,
    skillNetwork: null,
    skillNetworkLoading: false,
    careerPath: null,
    careerPathLoading: false,
    transitions: [],
    transitionsLoading: false,
    skillGaps: null,
    skillGapsLoading: false,
    peerComparison: null,
    peerComparisonLoading: false,

    fetchStatus: async () => {
      set((s) => { s.statusLoading = true; });
      try {
        const res = await api.get('/graph/status');
        set((s) => { s.status = res.data; });
      } catch {
        set((s) => { s.status = null; });
      } finally {
        set((s) => { s.statusLoading = false; });
      }
    },

    optIn: async () => {
      await api.post('/graph/opt-in');
      set((s) => {
        if (s.status) {
          s.status.optedIn = true;
          s.status.syncStatus = 'syncing';
        }
      });
    },

    optOut: async () => {
      await api.delete('/graph/opt-in');
      set((s) => {
        s.status = { optedIn: false, publicContributed: false, syncStatus: 'disabled', lastSyncAt: null, nodeCount: 0 };
        s.skillNetwork = null;
        s.careerPath = null;
        s.skillGaps = null;
        s.peerComparison = null;
      });
    },

    triggerSync: async () => {
      await api.post('/graph/sync');
      set((s) => { if (s.status) s.status.syncStatus = 'syncing'; });
    },

    fetchSkillNetwork: async () => {
      set((s) => { s.skillNetworkLoading = true; });
      try {
        const res = await api.get('/graph/insights/skill-network');
        set((s) => { s.skillNetwork = res.data; });
      } finally {
        set((s) => { s.skillNetworkLoading = false; });
      }
    },

    fetchCareerPath: async (from: string, to: string) => {
      set((s) => { s.careerPathLoading = true; });
      try {
        const res = await api.get('/graph/insights/career-path', { params: { from, to } });
        set((s) => { s.careerPath = res.data; });
      } finally {
        set((s) => { s.careerPathLoading = false; });
      }
    },

    fetchTransitions: async (position: string) => {
      set((s) => { s.transitionsLoading = true; });
      try {
        const res = await api.get('/graph/insights/career-transitions', { params: { position } });
        set((s) => { s.transitions = res.data; });
      } finally {
        set((s) => { s.transitionsLoading = false; });
      }
    },

    fetchSkillGaps: async (target: string) => {
      set((s) => { s.skillGapsLoading = true; });
      try {
        const res = await api.get('/graph/insights/skill-gaps', { params: { target } });
        set((s) => { s.skillGaps = res.data; });
      } finally {
        set((s) => { s.skillGapsLoading = false; });
      }
    },

    fetchPeerComparison: async () => {
      set((s) => { s.peerComparisonLoading = true; });
      try {
        const res = await api.get('/graph/insights/peer-comparison');
        set((s) => { s.peerComparison = res.data; });
      } finally {
        set((s) => { s.peerComparisonLoading = false; });
      }
    },

    contributePublic: async () => {
      await api.post('/graph/public/contribute');
      set((s) => { if (s.status) s.status.publicContributed = true; });
    },

    withdrawPublic: async () => {
      await api.delete('/graph/public/contribution');
      set((s) => { if (s.status) s.status.publicContributed = false; });
    },
  }))
);
