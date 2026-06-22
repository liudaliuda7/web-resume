import { CertificateEntry } from '@/types/blocks';
import { useLocale } from '@/hooks/useLocale';

interface Props {
  entry: CertificateEntry;
}

export function CertificateEntryAtom({ entry }: Props) {
  const { tContent } = useLocale();

  return (
    <div style={{ marginBottom: '6px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <strong style={{ fontSize: 'var(--font-body)', color: 'var(--color-text)' }}>
          {tContent(entry.name)}
        </strong>
        <span style={{ fontSize: '9.5pt', color: 'var(--color-secondary)' }}>
          {entry.date}
        </span>
      </div>
      <div style={{ fontSize: 'var(--font-body)', color: 'var(--color-secondary)', fontStyle: 'italic' }}>
        {tContent(entry.issuer)}
        {entry.url && (
          <span style={{ marginLeft: '6px', fontSize: '9pt' }}>{entry.url}</span>
        )}
      </div>
    </div>
  );
}
