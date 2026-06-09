import { WorkExperience } from '@/types/resume';

interface Props {
  items: WorkExperience[];
  sectionStyle?: React.CSSProperties;
}

export function ExperienceSection({ items, sectionStyle }: Props) {
  if (items.length === 0) return null;

  return (
    <div style={{ marginBottom: '14px', ...sectionStyle }}>
      <h2 style={{
        fontSize: '12pt',
        fontWeight: 700,
        textTransform: 'uppercase',
        borderBottom: '1px solid #D1D5DB',
        paddingBottom: '2px',
        marginBottom: '6px',
        color: 'var(--color-primary)',
        fontFamily: 'var(--font-family)',
      }}>
        Experience
      </h2>
      {items.map((exp) => (
        <div key={exp.id} style={{ marginBottom: '10px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <strong style={{ fontSize: 'var(--font-body)', color: 'var(--color-text)' }}>
              {exp.position || 'Position'}
            </strong>
            <span style={{ fontSize: '9.5pt', color: 'var(--color-secondary)' }}>
              {exp.startDate} - {exp.endDate || 'Present'}
            </span>
          </div>
          <div style={{ fontSize: 'var(--font-body)', color: 'var(--color-secondary)', fontStyle: 'italic' }}>
            {exp.company || 'Company'}
          </div>
          {exp.description && (
            <ul style={{ margin: '4px 0 0 0', paddingLeft: '18px', fontSize: 'var(--font-body)', color: 'var(--color-text)' }}>
              {exp.description.split('\n').filter(Boolean).map((line, i) => (
                <li key={i} style={{ marginBottom: '2px' }}>{line}</li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}
