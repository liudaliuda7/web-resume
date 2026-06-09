import { Education } from '@/types/resume';

interface Props {
  items: Education[];
  sectionStyle?: React.CSSProperties;
}

export function EducationSection({ items, sectionStyle }: Props) {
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
        Education
      </h2>
      {items.map((edu) => (
        <div key={edu.id} style={{ marginBottom: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <strong style={{ fontSize: 'var(--font-body)', color: 'var(--color-text)' }}>
              {edu.degree}{edu.field ? ` in ${edu.field}` : ''}
            </strong>
            <span style={{ fontSize: '9.5pt', color: 'var(--color-secondary)' }}>
              {edu.startDate} - {edu.endDate || 'Present'}
            </span>
          </div>
          <div style={{ fontSize: 'var(--font-body)', color: 'var(--color-secondary)' }}>
            {edu.institution || 'Institution'}
            {edu.gpa && <span> | GPA: {edu.gpa}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}
