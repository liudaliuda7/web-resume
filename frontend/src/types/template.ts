import { TypographyConfig, DEFAULT_TYPOGRAPHY } from '@/lib/typesetting/types';

export type LayoutType = 'classic' | 'modern' | 'sidebar';

export type FontFamily =
  | 'Times New Roman'
  | 'Georgia'
  | 'Inter'
  | 'Roboto'
  | 'Lato'
  | 'Merriweather'
  | 'Source Sans Pro';

export interface TemplateConfig {
  layout: LayoutType;
  colors: {
    primary: string;
    secondary: string;
    text: string;
    background: string;
  };
  font: {
    family: FontFamily;
    headingSize: number;
    bodySize: number;
  };
  typography?: TypographyConfig;
}

export const DEFAULT_TEMPLATE_CONFIG: TemplateConfig = {
  layout: 'classic',
  colors: {
    primary: '#1D4ED8',
    secondary: '#374151',
    text: '#111827',
    background: '#FFFFFF',
  },
  font: {
    family: 'Times New Roman',
    headingSize: 22,
    bodySize: 11,
  },
};

export const PRESET_THEMES = [
  {
    name: 'Professional Blue',
    colors: { primary: '#1D4ED8', secondary: '#374151', text: '#111827', background: '#FFFFFF' },
  },
  {
    name: 'Forest Green',
    colors: { primary: '#15803D', secondary: '#374151', text: '#111827', background: '#FFFFFF' },
  },
  {
    name: 'Warm Brown',
    colors: { primary: '#92400E', secondary: '#44403C', text: '#1C1917', background: '#FFFFFF' },
  },
  {
    name: 'Minimal Gray',
    colors: { primary: '#374151', secondary: '#6B7280', text: '#111827', background: '#FFFFFF' },
  },
  {
    name: 'Royal Purple',
    colors: { primary: '#6D28D9', secondary: '#4B5563', text: '#111827', background: '#FFFFFF' },
  },
];

// Legacy types kept for migration compatibility
export type SectionId = 'summary' | 'workExperience' | 'education' | 'skills';

export interface SectionConfig {
  id: SectionId;
  visible: boolean;
}

export interface LegacyTemplateConfig extends TemplateConfig {
  sections: SectionConfig[];
}
