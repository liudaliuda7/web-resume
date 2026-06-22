import { ProjectEntry, Localizable } from '@/types/blocks';
import { useLocale } from '@/hooks/useLocale';

interface Props {
  label: Localizable<string>;
  entries: ProjectEntry[];
}

export function ProjectsSection({ label, entries }: Props) {
  const { tContent } = useLocale();
  if (entries.length === 0) return null;

  return (
    <div style={{ marginBottom: '14px' }}>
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
        {tContent(label)}
      </h2>
      {entries.map((entry) => (
        <div key={entry.id} style={{ marginBottom: '10px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <strong style={{ fontSize: 'var(--font-body)', color: 'var(--color-text)' }}>
              {tContent(entry.name)}
              {entry.url && (
                <span style={{ fontWeight: 400, fontSize: '9pt', color: 'var(--color-secondary)', marginLeft: '6px' }}>
                  {entry.url}
                </span>
              )}
            </strong>
            {(entry.startDate || entry.endDate) && (
              <span style={{ fontSize: '9.5pt', color: 'var(--color-secondary)' }}>
                {entry.startDate}{entry.endDate ? ` - ${entry.endDate}` : ''}
              </span>
            )}
          </div>
          {tContent(entry.description) && (
            <p style={{ margin: '2px 0 0 0', fontSize: 'var(--font-body)', color: 'var(--color-text)' }}>
              {tContent(entry.description)}
            </p>
          )}
          {entry.technologies.length > 0 && (
            <div style={{ marginTop: '3px', fontSize: '9pt', color: 'var(--color-secondary)' }}>
              {entry.technologies.join(' · ')}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
