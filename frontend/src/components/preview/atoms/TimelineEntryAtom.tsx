import { TimelineEntry } from '@/types/blocks';
import { useLocale } from '@/hooks/useLocale';
import { UI } from '@/lib/i18n/uiTranslations';

interface Props {
  entry: TimelineEntry;
}

export function TimelineEntryAtom({ entry }: Props) {
  const { t, tContent } = useLocale();

  return (
    <div style={{ marginBottom: '10px' }}>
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
  );
}
