import { ResumeData } from '@/types/resume';
import { TemplateConfig, SectionId } from '@/types/template';
import { SummarySection } from '../sections/SummarySection';
import { ExperienceSection } from '../sections/ExperienceSection';
import { EducationSection } from '../sections/EducationSection';
import { SkillsSection } from '../sections/SkillsSection';

export interface LayoutProps {
  data: ResumeData;
  config: TemplateConfig;
}

export function ModernLayout({ data, config }: LayoutProps) {
  const cssVars = {
    '--color-primary': config.colors.primary,
    '--color-secondary': config.colors.secondary,
    '--color-text': config.colors.text,
    '--color-bg': config.colors.background,
    '--font-family': `"${config.font.family}", "Inter", sans-serif`,
    '--font-body': `${config.font.bodySize}pt`,
  } as React.CSSProperties;

  const contactItems = [
    data.personalInfo.email,
    data.personalInfo.phone,
    data.personalInfo.location,
    data.personalInfo.linkedIn,
    data.personalInfo.website,
  ].filter(Boolean);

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
      lineHeight: '1.5',
      color: 'var(--color-text)',
      backgroundColor: 'var(--color-bg)',
    }}>
      {/* Modern colored header band */}
      <div style={{
        backgroundColor: config.colors.primary,
        margin: '-15mm -15mm 16px -15mm',
        padding: '24px 15mm 20px 15mm',
      }}>
        <h1 style={{
          fontSize: `${config.font.headingSize}pt`,
          fontWeight: 600,
          margin: '0 0 6px 0',
          color: '#FFFFFF',
          fontFamily: 'var(--font-family)',
          letterSpacing: '0.5px',
        }}>
          {data.personalInfo.fullName || 'Your Name'}
        </h1>
        <div style={{
          fontSize: '9.5pt',
          color: 'rgba(255,255,255,0.85)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
        }}>
          {contactItems.map((item, i) => (
            <span key={i}>{item}</span>
          ))}
        </div>
      </div>

      {/* Body sections */}
      {config.sections
        .filter((s) => s.visible)
        .map((s) => sectionRenderers[s.id]())}
    </div>
  );
}
