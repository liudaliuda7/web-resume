import { v4 as uuidv4 } from 'uuid';
import { ResumeDataV1, ResumeDataV2, ResumeDataV3, I18nMetadata, createDefaultBlocks } from '@/types/resume';
import { ResumeBlock, HeaderBlockData, TextBlockData, TimelineBlockData, TimelineEntry, TagCloudBlockData, Localizable } from '@/types/blocks';
import { TemplateConfig, DEFAULT_TEMPLATE_CONFIG, LegacyTemplateConfig } from '@/types/template';
import { detectLocale, wrapInLocale } from '@/lib/i18n/resolveLocale';

function isV1Data(data: any): data is ResumeDataV1 {
  return data && !data.version && 'personalInfo' in data;
}

function isV2Data(data: any): data is ResumeDataV2 {
  return data && data.version === 2 && Array.isArray(data.blocks);
}

function isV3Data(data: any): data is ResumeDataV3 {
  return data && data.version === 3 && Array.isArray(data.blocks) && data.i18n;
}

function detectDefaultLocale(blocks: any[]): string {
  for (const block of blocks) {
    if (block.type === 'text' && block.data?.content && typeof block.data.content === 'string') {
      return detectLocale(block.data.content);
    }
    if (block.type === 'header' && block.data?.fullName && typeof block.data.fullName === 'string') {
      return detectLocale(block.data.fullName);
    }
  }
  return 'zh';
}

function wrapLocalizable(value: any, locale: string): Localizable<string> {
  if (value === null || value === undefined) return { [locale]: '' };
  if (typeof value === 'string') return { [locale]: value };
  if (typeof value === 'object' && !Array.isArray(value)) return value;
  return { [locale]: '' };
}

function migrateBlockDataToV3(block: any, locale: string): any {
  const data = { ...block.data };

  switch (block.type) {
    case 'header':
      data.fullName = wrapLocalizable(data.fullName, locale);
      data.location = wrapLocalizable(data.location, locale);
      break;
    case 'text':
      data.content = wrapLocalizable(data.content, locale);
      break;
    case 'timeline':
      if (data.entries) {
        data.entries = data.entries.map((entry: any) => ({
          ...entry,
          title: wrapLocalizable(entry.title, locale),
          subtitle: wrapLocalizable(entry.subtitle, locale),
          description: wrapLocalizable(entry.description, locale),
        }));
      }
      break;
    case 'tagCloud':
      if (data.categories) {
        data.categories = data.categories.map((cat: any) => ({
          ...cat,
          category: wrapLocalizable(cat.category, locale),
        }));
      }
      break;
    case 'list':
      if (data.items) {
        data.items = data.items.map((item: any) => ({
          ...item,
          text: wrapLocalizable(item.text, locale),
        }));
      }
      break;
    case 'projects':
      if (data.entries) {
        data.entries = data.entries.map((entry: any) => ({
          ...entry,
          name: wrapLocalizable(entry.name, locale),
          description: wrapLocalizable(entry.description, locale),
        }));
      }
      break;
    case 'certificates':
      if (data.entries) {
        data.entries = data.entries.map((entry: any) => ({
          ...entry,
          name: wrapLocalizable(entry.name, locale),
          issuer: wrapLocalizable(entry.issuer, locale),
        }));
      }
      break;
  }

  return data;
}

function migrateV2ToV3(data: ResumeDataV2): ResumeDataV3 {
  const defaultLocale = detectDefaultLocale(data.blocks);

  const blocks: ResumeBlock[] = data.blocks.map((block: any) => ({
    ...block,
    label: wrapLocalizable(block.label, defaultLocale),
    data: migrateBlockDataToV3(block, defaultLocale),
  }));

  const i18n: I18nMetadata = {
    defaultLocale,
    locales: [defaultLocale],
    glossary: {},
  };

  return {
    version: 3,
    i18n,
    blocks,
    ...(data.templateConfig ? { templateConfig: data.templateConfig } : {}),
  };
}

function migrateV1ToV2(data: ResumeDataV1): ResumeDataV2 {
  const blocks: ResumeBlock[] = [];

  const headerData: HeaderBlockData = {
    fullName: data.personalInfo.fullName || '',
    email: data.personalInfo.email || '',
    phone: data.personalInfo.phone || '',
    location: data.personalInfo.location || '',
    linkedIn: data.personalInfo.linkedIn || '',
    website: data.personalInfo.website || '',
  };
  blocks.push({
    id: uuidv4(),
    type: 'header',
    label: 'Header',
    icon: 'Person',
    visible: true,
    order: 0,
    removable: false,
    data: headerData,
  });

  if (data.personalInfo.summary) {
    const textData: TextBlockData = { content: data.personalInfo.summary };
    blocks.push({
      id: uuidv4(),
      type: 'text',
      label: 'Professional Summary',
      icon: 'Notes',
      visible: true,
      order: 1,
      removable: true,
      data: textData,
    });
  }

  if (data.workExperience && data.workExperience.length > 0) {
    const entries: TimelineEntry[] = data.workExperience.map((w) => ({
      id: w.id || uuidv4(),
      title: w.position || '',
      subtitle: w.company || '',
      startDate: w.startDate || '',
      endDate: w.endDate || '',
      description: w.description || '',
    }));
    const timelineData: TimelineBlockData = { variant: 'work', entries };
    blocks.push({
      id: uuidv4(),
      type: 'timeline',
      label: 'Work Experience',
      icon: 'Work',
      visible: true,
      order: 2,
      removable: true,
      data: timelineData,
    });
  }

  if (data.education && data.education.length > 0) {
    const entries: TimelineEntry[] = data.education.map((e) => ({
      id: e.id || uuidv4(),
      title: [e.degree, e.field].filter(Boolean).join(' in '),
      subtitle: e.institution || '',
      startDate: e.startDate || '',
      endDate: e.endDate || '',
      description: '',
      meta: e.gpa || '',
    }));
    const timelineData: TimelineBlockData = { variant: 'education', entries };
    blocks.push({
      id: uuidv4(),
      type: 'timeline',
      label: 'Education',
      icon: 'School',
      visible: true,
      order: 3,
      removable: true,
      data: timelineData,
    });
  }

  if (data.skills && data.skills.length > 0) {
    const tagCloudData: TagCloudBlockData = {
      categories: data.skills.map((s) => ({
        id: s.id || uuidv4(),
        category: s.category || '',
        items: s.items || [],
      })),
    };
    blocks.push({
      id: uuidv4(),
      type: 'tagCloud',
      label: 'Skills',
      icon: 'LocalOffer',
      visible: true,
      order: 4,
      removable: true,
      data: tagCloudData,
    });
  }

  let templateConfig: TemplateConfig | undefined;
  if (data.templateConfig) {
    const legacy = data.templateConfig as LegacyTemplateConfig;
    const { sections, ...rest } = legacy as any;
    templateConfig = rest as TemplateConfig;

    if (sections && Array.isArray(sections)) {
      const sectionBlockMap: Record<string, string> = {
        summary: blocks.find((b) => b.type === 'text')?.id || '',
        workExperience: blocks.find((b) => b.type === 'timeline' && (b.data as TimelineBlockData).variant === 'work')?.id || '',
        education: blocks.find((b) => b.type === 'timeline' && (b.data as TimelineBlockData).variant === 'education')?.id || '',
        skills: blocks.find((b) => b.type === 'tagCloud')?.id || '',
      };

      sections.forEach((sec: any, index: number) => {
        const blockId = sectionBlockMap[sec.id];
        if (blockId) {
          const block = blocks.find((b) => b.id === blockId);
          if (block) {
            block.visible = sec.visible;
            block.order = index + 1;
          }
        }
      });
    }
  }

  return {
    version: 2,
    blocks,
    ...(templateConfig ? { templateConfig } : {}),
  };
}

export function migrateResumeData(data: any): ResumeDataV3 {
  if (isV3Data(data)) {
    return data;
  }

  if (isV2Data(data)) {
    return migrateV2ToV3(data);
  }

  if (isV1Data(data)) {
    const v2 = migrateV1ToV2(data);
    return migrateV2ToV3(v2);
  }

  return {
    version: 3,
    i18n: { defaultLocale: 'zh', locales: ['zh'], glossary: {} },
    blocks: createDefaultBlocks(),
  };
}
