import { ResumeBlock, HeaderBlockData, TextBlockData, TimelineBlockData, TagCloudBlockData, ProjectEntry, BLOCK_TYPE_LABELS } from './blocks';
import { TemplateConfig } from './template';
import { v4 as uuidv4 } from 'uuid';

// --- Legacy V1 interfaces (kept for migration detection) ---

export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedIn: string;
  website: string;
  summary: string;
}

export interface WorkExperience {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  gpa: string;
}

export interface Skill {
  id: string;
  category: string;
  items: string[];
}

export interface ResumeDataV1 {
  personalInfo: PersonalInfo;
  workExperience: WorkExperience[];
  education: Education[];
  skills: Skill[];
  projects?: ProjectEntry[];
  templateConfig?: TemplateConfig;
}

// --- V2 block-based model ---

export interface ResumeDataV2 {
  version: 2;
  blocks: ResumeBlock[];
  templateConfig?: TemplateConfig;
}

// --- V3 i18n model ---

export interface I18nMetadata {
  defaultLocale: string;
  locales: string[];
  glossary: Record<string, string>;
}

export interface ResumeDataV3 {
  version: 3;
  i18n: I18nMetadata;
  blocks: ResumeBlock[];
  templateConfig?: TemplateConfig;
}

export type ResumeDataAny = ResumeDataV1 | ResumeDataV2 | ResumeDataV3;

export type ResumeData = ResumeDataV3;

export interface Resume {
  id: number;
  title: string;
  data: ResumeData;
  createdAt: string;
  updatedAt: string;
}

export function createDefaultBlocks(): ResumeBlock[] {
  return [
    {
      id: uuidv4(),
      type: 'header',
      label: BLOCK_TYPE_LABELS.header,
      icon: 'Person',
      visible: true,
      order: 0,
      removable: false,
      data: { fullName: '', email: '', phone: '', location: '', linkedIn: '', website: '' } as HeaderBlockData,
    },
    {
      id: uuidv4(),
      type: 'text',
      label: BLOCK_TYPE_LABELS.text,
      icon: 'Notes',
      visible: true,
      order: 1,
      removable: true,
      data: { content: '' } as TextBlockData,
    },
    {
      id: uuidv4(),
      type: 'timeline',
      label: BLOCK_TYPE_LABELS.timeline,
      icon: 'Work',
      visible: true,
      order: 2,
      removable: true,
      data: { variant: 'work', entries: [] } as TimelineBlockData,
    },
    {
      id: uuidv4(),
      type: 'timeline',
      label: { zh: '教育经历', en: 'Education' },
      icon: 'School',
      visible: true,
      order: 3,
      removable: true,
      data: { variant: 'education', entries: [] } as TimelineBlockData,
    },
    {
      id: uuidv4(),
      type: 'tagCloud',
      label: BLOCK_TYPE_LABELS.tagCloud,
      icon: 'LocalOffer',
      visible: true,
      order: 4,
      removable: true,
      data: { categories: [] } as TagCloudBlockData,
    },
  ];
}

export const emptyResumeData: ResumeData = {
  version: 3,
  i18n: {
    defaultLocale: 'zh',
    locales: ['zh'],
    glossary: {},
  },
  blocks: createDefaultBlocks(),
};
