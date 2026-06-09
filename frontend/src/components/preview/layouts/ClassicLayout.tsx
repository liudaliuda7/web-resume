import { ResumeData } from '@/types/resume';
import { TemplateConfig, SectionId } from '@/types/template';
import { HeaderSection } from '../sections/HeaderSection';
import { SummarySection } from '../sections/SummarySection';
import { ExperienceSection } from '../sections/ExperienceSection';
import { EducationSection } from '../sections/EducationSection';
import { SkillsSection } from '../sections/SkillsSection';

export interface LayoutProps {
  data: ResumeData;
  config: TemplateConfig;
}

export function ClassicLayout({ data, config }: LayoutProps) {
  const cssVars = {
    '--color-primary': config.colors.primary,
    '--color-secondary': config.colors.secondary,
    '--color-text': config.colors.text,
    '--color-bg': config.colors.background,
    '--font-family': `"${config.font.family}", Georgia, serif`,
    '--font-body': `${config.font.bodySize}pt`,
  } as React.CSSProperties;

  const sectionRenderers: Record<SectionId, () => React.ReactNode> = {
    summary: () => <SummarySection key="summary" summary={data.personalInfo.summary} />,
    workExperience: () => <ExperienceSection key="workExperience" items={data.workExperience} />,
    education: () => <EducationSection key="education" items={data.education} />,
    skills: () => <SkillsSection key="skills" items={data.skills} />,
  };

  return (
    <div style={{
      ...cssVars,
      fontFamily: 'var(--font-family)',
      fontSize: 'var(--font-body)',
      lineHeight: '1.4',
      color: 'var(--color-text)',
      backgroundColor: 'var(--color-bg)',
    }}>
      <HeaderSection personalInfo={data.personalInfo} config={config} variant="centered" />
      {config.sections
        .filter((s) => s.visible)
        .map((s) => sectionRenderers[s.id]())}
    </div>
  );
}
