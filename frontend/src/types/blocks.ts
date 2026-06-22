export type Localizable<T = string> = T | Record<string, T>;

export type BlockType =
  | 'header'
  | 'text'
  | 'timeline'
  | 'tagCloud'
  | 'list'
  | 'projects'
  | 'certificates';

export interface BlockBase {
  id: string;
  type: BlockType;
  label: Localizable<string>;
  icon?: string;
  visible: boolean;
  order: number;
  removable: boolean;
}

export interface HeaderBlockData {
  fullName: Localizable<string>;
  email: string;
  phone: string;
  location: Localizable<string>;
  linkedIn: string;
  website: string;
}

export interface TextBlockData {
  content: Localizable<string>;
}

export interface TimelineEntry {
  id: string;
  title: Localizable<string>;
  subtitle: Localizable<string>;
  startDate: string;
  endDate: string;
  description: Localizable<string>;
  meta?: string;
}

export interface TimelineBlockData {
  variant: 'work' | 'education' | 'generic';
  entries: TimelineEntry[];
}

export interface TagCloudCategory {
  id: string;
  category: Localizable<string>;
  items: string[];
}

export interface TagCloudBlockData {
  categories: TagCloudCategory[];
}

export interface ListItem {
  id: string;
  text: Localizable<string>;
}

export interface ListBlockData {
  items: ListItem[];
}

export interface ProjectEntry {
  id: string;
  name: Localizable<string>;
  url?: string;
  description: Localizable<string>;
  technologies: string[];
  startDate?: string;
  endDate?: string;
}

export interface ProjectsBlockData {
  entries: ProjectEntry[];
}

export interface CertificateEntry {
  id: string;
  name: Localizable<string>;
  issuer: Localizable<string>;
  date: string;
  url?: string;
}

export interface CertificatesBlockData {
  entries: CertificateEntry[];
}

export type HeaderBlock = BlockBase & { type: 'header'; data: HeaderBlockData };
export type TextBlock = BlockBase & { type: 'text'; data: TextBlockData };
export type TimelineBlock = BlockBase & { type: 'timeline'; data: TimelineBlockData };
export type TagCloudBlock = BlockBase & { type: 'tagCloud'; data: TagCloudBlockData };
export type ListBlock = BlockBase & { type: 'list'; data: ListBlockData };
export type ProjectsBlock = BlockBase & { type: 'projects'; data: ProjectsBlockData };
export type CertificatesBlock = BlockBase & { type: 'certificates'; data: CertificatesBlockData };

export type ResumeBlock =
  | HeaderBlock
  | TextBlock
  | TimelineBlock
  | TagCloudBlock
  | ListBlock
  | ProjectsBlock
  | CertificatesBlock;

export const BLOCK_TYPE_DEFAULTS: Record<BlockType, { label: string; icon: string }> = {
  header: { label: 'Header', icon: 'Person' },
  text: { label: 'Text', icon: 'Notes' },
  timeline: { label: 'Timeline', icon: 'Timeline' },
  tagCloud: { label: 'Skills', icon: 'LocalOffer' },
  list: { label: 'List', icon: 'FormatListBulleted' },
  projects: { label: 'Projects', icon: 'Code' },
  certificates: { label: 'Certificates', icon: 'WorkspacePremium' },
};

/** Localizable labels for block types — used for UI translation fallback */
export const BLOCK_TYPE_LABELS: Record<BlockType, Localizable<string>> = {
  header: { zh: '头部信息', en: 'Header' },
  text: { zh: '个人总结', en: 'Professional Summary' },
  timeline: { zh: '工作经历', en: 'Work Experience' },
  tagCloud: { zh: '技能', en: 'Skills' },
  list: { zh: '列表', en: 'List' },
  projects: { zh: '项目', en: 'Projects' },
  certificates: { zh: '证书', en: 'Certificates' },
};
