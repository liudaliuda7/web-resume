import { TimelineEntry, Localizable } from '@/types/blocks';
import { useLocale } from '@/hooks/useLocale';
import { UI } from '@/lib/i18n/uiTranslations';

interface Props {
  label: Localizable<string>;
  entries: TimelineEntry[];
  variant: 'work' | 'education' | 'generic';
}

export function TimelineSection({ label, entries, variant }: Props) {
  const { t, tContent } = useLocale();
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
              {tContent(entry.title) || t(UI.defaultTitle)}
            </strong>
            <span style={{ fontSize: '9.5pt', color: 'var(--color-secondary)' }}>
              {entry.startDate} - {entry.endDate || t(UI.presentDate)}
            </span>
          </div>
          <div style={{ fontSize: 'var(--font-body)', color: 'var(--color-secondary)', fontStyle: 'italic' }}>
            {tContent(entry.subtitle) || t(UI.defaultOrganization)}
            {entry.meta && <span> &mdash; {entry.meta}</span>}
          </div>
          {tContent(entry.description) && (
            <ul style={{ margin: '4px 0 0 0', paddingLeft: '18px', fontSize: 'var(--font-body)', color: 'var(--color-text)' }}>
              {tContent(entry.description).split('\n').filter(Boolean).map((line: string, i: number) => (
                <li key={i} style={{ marginBottom: '2px' }}>{line}</li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}
