import { Education } from '@/types/resume';
import { useLocale } from '@/hooks/useLocale';
import { UI } from '@/lib/i18n/uiTranslations';

interface Props {
  items: Education[];
  sectionStyle?: React.CSSProperties;
}

export function EducationSection({ items, sectionStyle }: Props) {
  const { t } = useLocale();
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
        {t(UI.sectionEducation)}
      </h2>
      {items.map((edu) => (
        <div key={edu.id} style={{ marginBottom: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <strong style={{ fontSize: 'var(--font-body)', color: 'var(--color-text)' }}>
              {edu.degree}{edu.field ? ` in ${edu.field}` : ''}
            </strong>
            <span style={{ fontSize: '9.5pt', color: 'var(--color-secondary)' }}>
              {edu.startDate} - {edu.endDate || t(UI.presentDate)}
            </span>
          </div>
          <div style={{ fontSize: 'var(--font-body)', color: 'var(--color-secondary)' }}>
            {edu.institution || t(UI.fieldInstitution)}
            {edu.gpa && <span> | GPA: {edu.gpa}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}
