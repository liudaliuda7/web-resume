import { v4 as uuidv4 } from 'uuid';
import { ResumeDataV1, ResumeDataV2, createDefaultBlocks } from '@/types/resume';
import { ResumeBlock, HeaderBlockData, TextBlockData, TimelineBlockData, TimelineEntry, TagCloudBlockData } from '@/types/blocks';
import { TemplateConfig, DEFAULT_TEMPLATE_CONFIG, LegacyTemplateConfig } from '@/types/template';

function isV1Data(data: any): data is ResumeDataV1 {
  return data && !data.version && 'personalInfo' in data;
}

function isV2Data(data: any): data is ResumeDataV2 {
  return data && data.version === 2 && Array.isArray(data.blocks);
}

export function migrateResumeData(data: any): ResumeDataV2 {
  if (isV2Data(data)) {
    return data;
  }

  if (!isV1Data(data)) {
    return { version: 2, blocks: createDefaultBlocks() };
  }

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
