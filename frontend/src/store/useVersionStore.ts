import { create } from 'zustand';
import api from '@/lib/api';

interface VersionSummary {
  id: number;
  versionNumber: number;
  savedByName: string;
  savedByEmail: string;
  message: string | null;
  createdAt: string;
}

interface DiffEntry {
  path: string;
  type: 'ADDED' | 'REMOVED' | 'MODIFIED';
  oldValue: string | null;
  newValue: string | null;
}

interface DiffResult {
  fromVersion: number;
  toVersion: number;
  changes: DiffEntry[];
}

interface VersionState {
  versions: VersionSummary[];
  isLoading: boolean;
  selectedVersions: [number | null, number | null];
  diffResult: DiffResult | null;
  isDiffLoading: boolean;

  fetchVersions: (resumeId: number) => Promise<void>;
  fetchDiff: (resumeId: number, from: number, to: number) => Promise<void>;
  rollback: (resumeId: number, versionNumber: number) => Promise<void>;
  selectVersion: (index: 0 | 1, versionNumber: number | null) => void;
  clearDiff: () => void;
}

export const useVersionStore = create<VersionState>((set, get) => ({
  versions: [],
  isLoading: false,
  selectedVersions: [null, null],
  diffResult: null,
  isDiffLoading: false,

  fetchVersions: async (resumeId: number) => {
    set({ isLoading: true });
    try {
      const res = await api.get(`/resumes/${resumeId}/versions`);
      set({ versions: res.data, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  fetchDiff: async (resumeId: number, from: number, to: number) => {
    set({ isDiffLoading: true });
    try {
      const res = await api.get(`/resumes/${resumeId}/versions/diff`, { params: { from, to } });
      set({ diffResult: res.data, isDiffLoading: false });
    } catch {
      set({ isDiffLoading: false });
    }
  },

  rollback: async (resumeId: number, versionNumber: number) => {
    try {
      await api.post(`/resumes/${resumeId}/versions/${versionNumber}/rollback`);
      await get().fetchVersions(resumeId);
    } catch {
      throw new Error('Failed to rollback');
    }
  },

  selectVersion: (index: 0 | 1, versionNumber: number | null) => {
    const selected = [...get().selectedVersions] as [number | null, number | null];
    selected[index] = versionNumber;
    set({ selectedVersions: selected });
  },

  clearDiff: () => {
    set({ diffResult: null, selectedVersions: [null, null] });
  },
}));
