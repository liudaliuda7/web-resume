import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { v4 as uuidv4 } from 'uuid';
import { ResumeData, ResumeDataAny, emptyResumeData, createDefaultBlocks } from '@/types/resume';
import { TemplateConfig, LayoutType, FontFamily, DEFAULT_TEMPLATE_CONFIG } from '@/types/template';
import { ResumeBlock, BlockType, HeaderBlockData, TextBlockData, TimelineBlockData, TimelineEntry, TagCloudBlockData, TagCloudCategory, ListBlockData, ProjectsBlockData, ProjectEntry, CertificatesBlockData, CertificateEntry, BLOCK_TYPE_DEFAULTS } from '@/types/blocks';
import { OperationMessage } from '@/types/collaboration';
import { migrateResumeData } from '@/lib/migration/migrateResumeData';
import { useI18nStore } from '@/store/useI18nStore';

// #region debug-point helpers
const DEBUG_SERVER_URL = 'http://127.0.0.1:7777/event';
const DEBUG_SESSION_ID = 'pdf-import-content-mismatch';
function debugLog(hypothesisId: string, location: string, msg: string, data?: any) {
  fetch(DEBUG_SERVER_URL, {
    method: 'POST',
    body: JSON.stringify({ sessionId: DEBUG_SESSION_ID, runId: 'pre', hypothesisId, location, msg: '[DEBUG] ' + msg, data: data ?? {}, ts: Date.now() }),
    headers: { 'Content-Type': 'application/json' },
  }).catch(() => {});
}
// #endregion

interface ResumeListItem {
  id: number;
  title: string;
  updatedAt: string;
}

interface ResumeState {
  currentResumeId: number | null;
  templateId: number | null;
  title: string;
  data: ResumeData;
  templateConfig: TemplateConfig;
  isDirty: boolean;
  resumeList: ResumeListItem[];

  // Block CRUD
  addBlock: (type: BlockType, afterBlockId?: string) => string;
  removeBlock: (blockId: string) => void;
  updateBlockMeta: (blockId: string, updates: Partial<Pick<ResumeBlock, 'label' | 'icon' | 'visible'>>) => void;
  reorderBlocks: (fromIndex: number, toIndex: number) => void;

  // Block data mutations
  updateBlockData: (blockId: string, updater: (data: any) => void) => void;
  addBlockItem: (blockId: string) => void;
  removeBlockItem: (blockId: string, itemId: string) => void;
  updateBlockItem: (blockId: string, itemId: string, field: string, value: unknown) => void;

  // Header convenience
  updatePersonalInfo: (field: string, value: string) => void;

  // Template
  setLayout: (layout: LayoutType) => void;
  setColor: (key: keyof TemplateConfig['colors'], value: string) => void;
  setColors: (colors: TemplateConfig['colors']) => void;
  setFontFamily: (family: FontFamily) => void;
  setFontSize: (key: 'headingSize' | 'bodySize', value: number) => void;
  setTypography: (typography: Partial<import('@/lib/typesetting/types').TypographyConfig>) => void;

  // Data loading
  setResumeData: (data: ResumeDataAny, id?: number, title?: string, templateId?: number | null) => void;
  setTemplateId: (templateId: number | null) => void;
  setTitle: (title: string) => void;
  resetToEmpty: () => void;
  markClean: () => void;
  setResumeList: (list: ResumeListItem[]) => void;

  // Collaboration
  applyRemoteOperation: (op: OperationMessage) => void;
  applyFullState: (jsonData: string) => void;
}

function createEmptyBlockData(type: BlockType): any {
  switch (type) {
    case 'header':
      return { fullName: '', email: '', phone: '', location: '', linkedIn: '', website: '' };
    case 'text':
      return { content: '' };
    case 'timeline':
      return { variant: 'generic', entries: [] };
    case 'tagCloud':
      return { categories: [] };
    case 'list':
      return { items: [] };
    case 'projects':
      return { entries: [] };
    case 'certificates':
      return { entries: [] };
  }
}

function getBlockEntries(block: ResumeBlock): any[] | null {
  switch (block.type) {
    case 'timeline':
      return block.data.entries;
    case 'tagCloud':
      return block.data.categories;
    case 'list':
      return block.data.items;
    case 'projects':
      return block.data.entries;
    case 'certificates':
      return block.data.entries;
    default:
      return null;
  }
}

function createEmptyItem(block: ResumeBlock): any {
  switch (block.type) {
    case 'timeline':
      return { id: uuidv4(), title: '', subtitle: '', startDate: '', endDate: '', description: '' };
    case 'tagCloud':
      return { id: uuidv4(), category: '', items: [] };
    case 'list':
      return { id: uuidv4(), text: '' };
    case 'projects':
      return { id: uuidv4(), name: '', description: '', technologies: [] };
    case 'certificates':
      return { id: uuidv4(), name: '', issuer: '', date: '' };
    default:
      return null;
  }
}

export const useResumeStore = create<ResumeState>()(
  immer((set) => ({
    currentResumeId: null,
    templateId: null,
    title: 'Untitled Resume',
    data: emptyResumeData,
    templateConfig: DEFAULT_TEMPLATE_CONFIG,
    isDirty: false,
    resumeList: [],

    addBlock: (type, afterBlockId) => {
      const newId = uuidv4();
      set((state) => {
        const blocks = state.data.blocks;
        const defaults = BLOCK_TYPE_DEFAULTS[type];
        const maxOrder = blocks.reduce((max, b) => Math.max(max, b.order), -1);

        let insertOrder: number;
        if (afterBlockId) {
          const afterBlock = blocks.find((b) => b.id === afterBlockId);
          insertOrder = afterBlock ? afterBlock.order + 1 : maxOrder + 1;
          blocks.forEach((b) => {
            if (b.order >= insertOrder) b.order++;
          });
        } else {
          insertOrder = maxOrder + 1;
        }

        const newBlock: any = {
          id: newId,
          type,
          label: defaults.label,
          icon: defaults.icon,
          visible: true,
          order: insertOrder,
          removable: true,
          data: createEmptyBlockData(type),
        };
        blocks.push(newBlock);
        state.isDirty = true;
      });
      return newId;
    },

    removeBlock: (blockId) =>
      set((state) => {
        const block = state.data.blocks.find((b) => b.id === blockId);
        if (!block || !block.removable) return;
        state.data.blocks = state.data.blocks.filter((b) => b.id !== blockId);
        state.isDirty = true;
      }),

    updateBlockMeta: (blockId, updates) =>
      set((state) => {
        const block = state.data.blocks.find((b) => b.id === blockId);
        if (!block) return;
        if (updates.label !== undefined) block.label = updates.label;
        if (updates.icon !== undefined) block.icon = updates.icon;
        if (updates.visible !== undefined) block.visible = updates.visible;
        state.isDirty = true;
      }),

    reorderBlocks: (fromIndex, toIndex) =>
      set((state) => {
        const sorted = [...state.data.blocks].sort((a, b) => a.order - b.order);
        const [moved] = sorted.splice(fromIndex, 1);
        sorted.splice(toIndex, 0, moved);
        sorted.forEach((b, i) => {
          const real = state.data.blocks.find((rb) => rb.id === b.id);
          if (real) real.order = i;
        });
        state.isDirty = true;
      }),

    updateBlockData: (blockId, updater) =>
      set((state) => {
        const block = state.data.blocks.find((b) => b.id === blockId);
        if (block) {
          updater(block.data);
          state.isDirty = true;
        }
      }),

    addBlockItem: (blockId) =>
      set((state) => {
        const block = state.data.blocks.find((b) => b.id === blockId);
        if (!block) return;
        const entries = getBlockEntries(block as ResumeBlock);
        if (entries) {
          entries.push(createEmptyItem(block as ResumeBlock));
          state.isDirty = true;
        }
      }),

    removeBlockItem: (blockId, itemId) =>
      set((state) => {
        const block = state.data.blocks.find((b) => b.id === blockId);
        if (!block) return;
        switch (block.type) {
          case 'timeline':
            block.data.entries = block.data.entries.filter((e: any) => e.id !== itemId);
            break;
          case 'tagCloud':
            block.data.categories = block.data.categories.filter((c: any) => c.id !== itemId);
            break;
          case 'list':
            block.data.items = block.data.items.filter((i: any) => i.id !== itemId);
            break;
          case 'projects':
            block.data.entries = block.data.entries.filter((e: any) => e.id !== itemId);
            break;
          case 'certificates':
            block.data.entries = block.data.entries.filter((e: any) => e.id !== itemId);
            break;
        }
        state.isDirty = true;
      }),

    updateBlockItem: (blockId, itemId, field, value) =>
      set((state) => {
        const block = state.data.blocks.find((b) => b.id === blockId);
        if (!block) return;
        const entries = getBlockEntries(block as ResumeBlock);
        if (entries) {
          const item = entries.find((e: any) => e.id === itemId);
          if (item) {
            (item as any)[field] = value;
            state.isDirty = true;
          }
        }
      }),

    updatePersonalInfo: (field, value) =>
      set((state) => {
        const header = state.data.blocks.find((b) => b.type === 'header');
        if (header) {
          (header.data as any)[field] = value;
          state.isDirty = true;
        }
      }),

    setLayout: (layout) =>
      set((state) => {
        state.templateConfig.layout = layout;
        state.isDirty = true;
      }),

    setColor: (key, value) =>
      set((state) => {
        state.templateConfig.colors[key] = value;
        state.isDirty = true;
      }),

    setColors: (colors) =>
      set((state) => {
        state.templateConfig.colors = colors;
        state.isDirty = true;
      }),

    setFontFamily: (family) =>
      set((state) => {
        state.templateConfig.font.family = family;
        state.isDirty = true;
      }),

    setFontSize: (key, value) =>
      set((state) => {
        state.templateConfig.font[key] = value;
        state.isDirty = true;
      }),

    setTypography: (typography) =>
      set((state) => {
        state.templateConfig.typography = {
          ...(state.templateConfig.typography || {}),
          ...typography,
        } as import('@/lib/typesetting/types').TypographyConfig;
        state.isDirty = true;
      }),

    setResumeData: (rawData, id, title, templateId) =>
      set((state) => {
        // #region debug-point B:set-resume-start
        debugLog('B', 'useResumeStore.ts:setResumeData', 'setResumeData called', { hasVersion: (rawData as any).version, hasBlocks: Array.isArray((rawData as any).blocks), blockCount: (rawData as any).blocks?.length ?? 0 });
        // #endregion
        const migrated = migrateResumeData(rawData);
        const { templateConfig, ...rest } = migrated;
        // #region debug-point B:set-resume-migrated
        debugLog('B', 'useResumeStore.ts:setResumeData', 'Data migrated', { version: migrated.version, defaultLocale: migrated.i18n?.defaultLocale, blockCount: migrated.blocks.length, blockTypes: migrated.blocks.map((b: any) => b.type), blockLabels: migrated.blocks.map((b: any) => b.label) });
        // #endregion
        state.data = rest as ResumeData;
        state.templateConfig = templateConfig || DEFAULT_TEMPLATE_CONFIG;
        if (id !== undefined) state.currentResumeId = id;
        if (title !== undefined) state.title = title;
        if (templateId !== undefined) state.templateId = templateId ?? null;
        state.isDirty = false;
        if (migrated.i18n) {
          useI18nStore.getState().hydrateFromResume(migrated.i18n);
        }
      }),

    setTemplateId: (templateId) =>
      set((state) => {
        state.templateId = templateId;
      }),

    setTitle: (title) =>
      set((state) => {
        state.title = title;
        state.isDirty = true;
      }),

    resetToEmpty: () =>
      set((state) => {
        state.currentResumeId = null;
        state.templateId = null;
        state.title = 'Untitled Resume';
        state.data = { version: 3, i18n: { defaultLocale: 'zh', locales: ['zh'], glossary: {} }, blocks: createDefaultBlocks() };
        state.templateConfig = DEFAULT_TEMPLATE_CONFIG;
        state.isDirty = false;
      }),

    markClean: () =>
      set((state) => {
        state.isDirty = false;
      }),

    setResumeList: (list) =>
      set((state) => {
        state.resumeList = list;
      }),

    applyRemoteOperation: (op) =>
      set((state) => {
        const blockId = op.section;
        const block = state.data.blocks.find((b) => b.id === blockId);
        if (!block) return;

        switch (op.type) {
          case 'UPDATE_FIELD': {
            if (op.field) {
              (block.data as any)[op.field] = op.value;
            }
            break;
          }
          case 'INSERT_ITEM': {
            const entries = getBlockEntries(block as ResumeBlock);
            if (entries && op.value) {
              entries.push(op.value as any);
            }
            break;
          }
          case 'REMOVE_ITEM': {
            if (op.itemId) {
              switch (block.type) {
                case 'timeline':
                  block.data.entries = block.data.entries.filter((e: any) => e.id !== op.itemId);
                  break;
                case 'tagCloud':
                  block.data.categories = block.data.categories.filter((c: any) => c.id !== op.itemId);
                  break;
                case 'list':
                  block.data.items = block.data.items.filter((i: any) => i.id !== op.itemId);
                  break;
                case 'projects':
                  block.data.entries = block.data.entries.filter((e: any) => e.id !== op.itemId);
                  break;
                case 'certificates':
                  block.data.entries = block.data.entries.filter((e: any) => e.id !== op.itemId);
                  break;
              }
            }
            break;
          }
          case 'UPDATE_ITEM': {
            const entries = getBlockEntries(block as ResumeBlock);
            if (entries && op.itemId && op.field) {
              const item = entries.find((i: any) => i.id === op.itemId);
              if (item) {
                (item as any)[op.field] = op.value;
              }
            }
            break;
          }
          case 'REORDER_ITEM': {
            const entries = getBlockEntries(block as ResumeBlock);
            if (entries && op.itemId && op.index !== undefined) {
              const currentIndex = entries.findIndex((i: any) => i.id === op.itemId);
              if (currentIndex >= 0) {
                const [moved] = entries.splice(currentIndex, 1);
                entries.splice(op.index, 0, moved);
              }
            }
            break;
          }
        }
      }),

    applyFullState: (jsonData) =>
      set((state) => {
        try {
          const parsed = JSON.parse(jsonData);
          const migrated = migrateResumeData(parsed);
          const { templateConfig, ...rest } = migrated;
          state.data = rest as ResumeData;
          if (templateConfig) {
            state.templateConfig = templateConfig;
          }
          state.isDirty = false;
        } catch (e) {
          console.error('Failed to parse remote state:', e);
        }
      }),
  }))
);
