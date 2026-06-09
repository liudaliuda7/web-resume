import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { v4 as uuidv4 } from 'uuid';
import { ResumeData, PersonalInfo, WorkExperience, Education, Skill, emptyResumeData } from '@/types/resume';
import { TemplateConfig, LayoutType, FontFamily, SectionConfig, SectionId, DEFAULT_TEMPLATE_CONFIG } from '@/types/template';
import { OperationMessage } from '@/types/collaboration';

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

  updatePersonalInfo: (field: keyof PersonalInfo, value: string) => void;

  addWorkExperience: () => void;
  updateWorkExperience: (id: string, field: keyof WorkExperience, value: string) => void;
  removeWorkExperience: (id: string) => void;

  addEducation: () => void;
  updateEducation: (id: string, field: keyof Education, value: string) => void;
  removeEducation: (id: string) => void;

  addSkillCategory: () => void;
  updateSkillCategory: (id: string, category: string) => void;
  addSkillItem: (categoryId: string, item: string) => void;
  removeSkillItem: (categoryId: string, item: string) => void;
  removeSkillCategory: (id: string) => void;

  setLayout: (layout: LayoutType) => void;
  setColor: (key: keyof TemplateConfig['colors'], value: string) => void;
  setColors: (colors: TemplateConfig['colors']) => void;
  setFontFamily: (family: FontFamily) => void;
  setFontSize: (key: 'headingSize' | 'bodySize', value: number) => void;
  toggleSectionVisibility: (sectionId: SectionId) => void;
  reorderSections: (fromIndex: number, toIndex: number) => void;

  setResumeData: (data: ResumeData, id?: number, title?: string, templateId?: number | null) => void;
  setTemplateId: (templateId: number | null) => void;
  setTitle: (title: string) => void;
  resetToEmpty: () => void;
  markClean: () => void;
  setResumeList: (list: ResumeListItem[]) => void;

  applyRemoteOperation: (op: OperationMessage) => void;
  applyFullState: (jsonData: string) => void;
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

    updatePersonalInfo: (field, value) =>
      set((state) => {
        state.data.personalInfo[field] = value;
        state.isDirty = true;
      }),

    addWorkExperience: () =>
      set((state) => {
        state.data.workExperience.push({
          id: uuidv4(),
          company: '',
          position: '',
          startDate: '',
          endDate: '',
          description: '',
        });
        state.isDirty = true;
      }),

    updateWorkExperience: (id, field, value) =>
      set((state) => {
        const item = state.data.workExperience.find((w) => w.id === id);
        if (item) {
          (item as any)[field] = value;
          state.isDirty = true;
        }
      }),

    removeWorkExperience: (id) =>
      set((state) => {
        state.data.workExperience = state.data.workExperience.filter((w) => w.id !== id);
        state.isDirty = true;
      }),

    addEducation: () =>
      set((state) => {
        state.data.education.push({
          id: uuidv4(),
          institution: '',
          degree: '',
          field: '',
          startDate: '',
          endDate: '',
          gpa: '',
        });
        state.isDirty = true;
      }),

    updateEducation: (id, field, value) =>
      set((state) => {
        const item = state.data.education.find((e) => e.id === id);
        if (item) {
          (item as any)[field] = value;
          state.isDirty = true;
        }
      }),

    removeEducation: (id) =>
      set((state) => {
        state.data.education = state.data.education.filter((e) => e.id !== id);
        state.isDirty = true;
      }),

    addSkillCategory: () =>
      set((state) => {
        state.data.skills.push({
          id: uuidv4(),
          category: '',
          items: [],
        });
        state.isDirty = true;
      }),

    updateSkillCategory: (id, category) =>
      set((state) => {
        const skill = state.data.skills.find((s) => s.id === id);
        if (skill) {
          skill.category = category;
          state.isDirty = true;
        }
      }),

    addSkillItem: (categoryId, item) =>
      set((state) => {
        const skill = state.data.skills.find((s) => s.id === categoryId);
        if (skill && !skill.items.includes(item)) {
          skill.items.push(item);
          state.isDirty = true;
        }
      }),

    removeSkillItem: (categoryId, item) =>
      set((state) => {
        const skill = state.data.skills.find((s) => s.id === categoryId);
        if (skill) {
          skill.items = skill.items.filter((i) => i !== item);
          state.isDirty = true;
        }
      }),

    removeSkillCategory: (id) =>
      set((state) => {
        state.data.skills = state.data.skills.filter((s) => s.id !== id);
        state.isDirty = true;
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

    toggleSectionVisibility: (sectionId) =>
      set((state) => {
        const section = state.templateConfig.sections.find((s) => s.id === sectionId);
        if (section) {
          section.visible = !section.visible;
          state.isDirty = true;
        }
      }),

    reorderSections: (fromIndex, toIndex) =>
      set((state) => {
        const sections = state.templateConfig.sections;
        const [moved] = sections.splice(fromIndex, 1);
        sections.splice(toIndex, 0, moved);
        state.isDirty = true;
      }),

    setResumeData: (data, id, title, templateId) =>
      set((state) => {
        const { templateConfig, ...resumeData } = data;
        state.data = resumeData as ResumeData;
        state.templateConfig = templateConfig || DEFAULT_TEMPLATE_CONFIG;
        if (id !== undefined) state.currentResumeId = id;
        if (title !== undefined) state.title = title;
        if (templateId !== undefined) state.templateId = templateId ?? null;
        state.isDirty = false;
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
        state.data = emptyResumeData;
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
        switch (op.type) {
          case 'UPDATE_FIELD': {
            const section = state.data[op.section as keyof ResumeData];
            if (section && typeof section === 'object' && !Array.isArray(section) && op.field) {
              (section as any)[op.field] = op.value;
            }
            break;
          }
          case 'INSERT_ITEM': {
            const arr = state.data[op.section as keyof ResumeData];
            if (Array.isArray(arr) && op.value) {
              arr.push(op.value as any);
            }
            break;
          }
          case 'REMOVE_ITEM': {
            const section = op.section as keyof ResumeData;
            const arr = state.data[section];
            if (Array.isArray(arr) && op.itemId) {
              (state.data as any)[section] = arr.filter((item: any) => item.id !== op.itemId);
            }
            break;
          }
          case 'UPDATE_ITEM': {
            const arr = state.data[op.section as keyof ResumeData];
            if (Array.isArray(arr) && op.itemId && op.field) {
              const item = arr.find((i: any) => i.id === op.itemId);
              if (item) {
                (item as any)[op.field] = op.value;
              }
            }
            break;
          }
          case 'REORDER_ITEM': {
            const arr = state.data[op.section as keyof ResumeData];
            if (Array.isArray(arr) && op.itemId && op.index !== undefined) {
              const currentIndex = arr.findIndex((i: any) => i.id === op.itemId);
              if (currentIndex >= 0) {
                const [moved] = (arr as any[]).splice(currentIndex, 1);
                (arr as any[]).splice(op.index, 0, moved);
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
          const { templateConfig, ...resumeData } = parsed;
          state.data = resumeData as ResumeData;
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
