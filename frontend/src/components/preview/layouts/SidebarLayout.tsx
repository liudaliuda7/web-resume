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

export function SidebarLayout({ data, config }: LayoutProps) {
  const cssVars = {
    '--color-primary': config.colors.primary,
    '--color-secondary': config.colors.secondary,
    '--color-text': config.colors.text,
    '--color-bg': config.colors.background,
    '--font-family': `"${config.font.family}", "Inter", sans-serif`,
    '--font-body': `${config.font.bodySize}pt`,
  } as React.CSSProperties;

  const contactItems = [
    { label: 'Email', value: data.personalInfo.email },
    { label: 'Phone', value: data.personalInfo.phone },
    { label: 'Location', value: data.personalInfo.location },
    { label: 'LinkedIn', value: data.personalInfo.linkedIn },
    { label: 'Website', value: data.personalInfo.website },
  ].filter((item) => item.value);

  const mainSections = config.sections.filter(
    (s) => s.visible && s.id !== 'skills'
  );

  const showSkills = config.sections.find((s) => s.id === 'skills')?.visible && data.skills.length > 0;

  const sectionRenderers: Record<SectionId, () => React.ReactNode> = {
    summary: () => <SummarySection key="summary" summary={data.personalInfo.summary} />,
    workExperience: () => <ExperienceSection key="workExperience" items={data.workExperience} />,
    education: () => <EducationSection key="education" items={data.education} />,
    skills: () => null,
  };

  return (
    <div style={{
      ...cssVars,
      fontFamily: 'var(--font-family)',
      fontSize: 'var(--font-body)',
      lineHeight: '1.4',
      color: 'var(--color-text)',
      backgroundColor: 'var(--color-bg)',
      display: 'flex',
      gap: '0',
      margin: '-15mm',
      minHeight: '297mm',
    }}>
      {/* Sidebar */}
      <div style={{
        width: '30%',
        backgroundColor: `${config.colors.primary}10`,
        borderRight: `2px solid ${config.colors.primary}30`,
        padding: '15mm 12px 15mm 15mm',
        flexShrink: 0,
      }}>
        <h1 style={{
          fontSize: `${Math.min(config.font.headingSize, 20)}pt`,
          fontWeight: 700,
          margin: '0 0 16px 0',
          color: 'var(--color-primary)',
          fontFamily: 'var(--font-family)',
          lineHeight: '1.2',
        }}>
          {data.personalInfo.fullName || 'Your Name'}
        </h1>

        {/* Contact info */}
        {contactItems.length > 0 && (
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{
              fontSize: '10pt',
              fontWeight: 700,
              textTransform: 'uppercase',
              color: 'var(--color-primary)',
              marginBottom: '8px',
              letterSpacing: '0.5px',
            }}>
              Contact
            </h3>
            {contactItems.map((item, i) => (
              <div key={i} style={{ marginBottom: '6px', fontSize: '9pt' }}>
                <div style={{ color: 'var(--color-secondary)', fontSize: '8pt', textTransform: 'uppercase' }}>
                  {item.label}
                </div>
                <div style={{ color: 'var(--color-text)', wordBreak: 'break-all' }}>
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Skills in sidebar */}
        {showSkills && (
          <div>
            <h3 style={{
              fontSize: '10pt',
              fontWeight: 700,
              textTransform: 'uppercase',
              color: 'var(--color-primary)',
              marginBottom: '8px',
              letterSpacing: '0.5px',
            }}>
              Skills
            </h3>
            {data.skills.map((skill) => (
              <div key={skill.id} style={{ marginBottom: '8px' }}>
                {skill.category && (
                  <div style={{ fontWeight: 600, fontSize: '9pt', color: 'var(--color-text)', marginBottom: '2px' }}>
                    {skill.category}
                  </div>
                )}
                <div style={{ fontSize: '9pt', color: 'var(--color-secondary)' }}>
                  {skill.items.join(', ')}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main content */}
      <div style={{
        flex: 1,
        padding: '15mm 15mm 15mm 16px',
      }}>
        {mainSections.map((s) => sectionRenderers[s.id]())}
      </div>
    </div>
  );
}
