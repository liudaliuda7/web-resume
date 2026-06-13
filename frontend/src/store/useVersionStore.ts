import { create } from 'zustand';
import api from '@/lib/api';
import { keyManager } from '@/lib/crypto/keyManager';
import { decrypt, isEncrypted } from '@/lib/crypto/encryption';
import { decodeFromBase64 } from '@/lib/base64';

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

function computeClientDiff(fromJson: string, toJson: string, fromVer: number, toVer: number): DiffResult {
  const changes: DiffEntry[] = [];
  try {
    const fromObj = JSON.parse(fromJson);
    const toObj = JSON.parse(toJson);
    diffObjects(fromObj, toObj, '', changes);
  } catch {
    changes.push({ path: 'root', type: 'MODIFIED', oldValue: '[parse error]', newValue: '[parse error]' });
  }
  return { fromVersion: fromVer, toVersion: toVer, changes };
}

function diffObjects(a: any, b: any, path: string, changes: DiffEntry[]) {
  if (a === b) return;
  if (typeof a !== typeof b || a === null || b === null) {
    changes.push({ path: path || 'root', type: 'MODIFIED', oldValue: JSON.stringify(a), newValue: JSON.stringify(b) });
    return;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    const maxLen = Math.max(a.length, b.length);
    for (let i = 0; i < maxLen; i++) {
      if (i >= a.length) changes.push({ path: `${path}[${i}]`, type: 'ADDED', oldValue: null, newValue: JSON.stringify(b[i]) });
      else if (i >= b.length) changes.push({ path: `${path}[${i}]`, type: 'REMOVED', oldValue: JSON.stringify(a[i]), newValue: null });
      else diffObjects(a[i], b[i], `${path}[${i}]`, changes);
    }
    return;
  }
  if (typeof a === 'object') {
    const keys = Array.from(new Set([...Object.keys(a), ...Object.keys(b)]));
    for (const key of keys) {
      const newPath = path ? `${path}.${key}` : key;
      if (!(key in a)) changes.push({ path: newPath, type: 'ADDED', oldValue: null, newValue: JSON.stringify(b[key]) });
      else if (!(key in b)) changes.push({ path: newPath, type: 'REMOVED', oldValue: JSON.stringify(a[key]), newValue: null });
      else diffObjects(a[key], b[key], newPath, changes);
    }
    return;
  }
  if (a !== b) {
    changes.push({ path: path || 'root', type: 'MODIFIED', oldValue: String(a), newValue: String(b) });
  }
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
      if (keyManager.isEncryptionEnabled() && keyManager.isReady()) {
        const [fromRes, toRes] = await Promise.all([
          api.get(`/resumes/${resumeId}/versions/${from}`),
          api.get(`/resumes/${resumeId}/versions/${to}`),
        ]);
        let fromData = decodeFromBase64(fromRes.data.data);
        let toData = decodeFromBase64(toRes.data.data);
        if (isEncrypted(fromData)) fromData = await decrypt(fromData, keyManager.getKey());
        if (isEncrypted(toData)) toData = await decrypt(toData, keyManager.getKey());
        const result = computeClientDiff(fromData, toData, from, to);
        set({ diffResult: result, isDiffLoading: false });
      } else {
        const res = await api.get(`/resumes/${resumeId}/versions/diff`, { params: { from, to } });
        set({ diffResult: res.data, isDiffLoading: false });
      }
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
