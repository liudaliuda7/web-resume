import { ProjectEntry } from '@/types/blocks';
import { useLocale } from '@/hooks/useLocale';

interface Props {
  entry: ProjectEntry;
}

export function ProjectEntryAtom({ entry }: Props) {
  const { tContent } = useLocale();

  return (
    <div style={{ marginBottom: '10px' }}>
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
  );
}
