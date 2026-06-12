import { TimelineEntry } from '@/types/blocks';

interface Props {
  label: string;
  entries: TimelineEntry[];
  variant: 'work' | 'education' | 'generic';
}

export function TimelineSection({ label, entries, variant }: Props) {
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
        {label}
      </h2>
      {entries.map((entry) => (
        <div key={entry.id} style={{ marginBottom: '10px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <strong style={{ fontSize: 'var(--font-body)', color: 'var(--color-text)' }}>
              {entry.title || 'Title'}
            </strong>
            <span style={{ fontSize: '9.5pt', color: 'var(--color-secondary)' }}>
              {entry.startDate} - {entry.endDate || 'Present'}
            </span>
          </div>
          <div style={{ fontSize: 'var(--font-body)', color: 'var(--color-secondary)', fontStyle: 'italic' }}>
            {entry.subtitle || 'Organization'}
            {entry.meta && <span> &mdash; {entry.meta}</span>}
          </div>
          {entry.description && (
            <ul style={{ margin: '4px 0 0 0', paddingLeft: '18px', fontSize: 'var(--font-body)', color: 'var(--color-text)' }}>
              {entry.description.split('\n').filter(Boolean).map((line, i) => (
                <li key={i} style={{ marginBottom: '2px' }}>{line}</li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}
