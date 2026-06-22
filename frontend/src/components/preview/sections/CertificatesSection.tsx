import { CertificateEntry, Localizable } from '@/types/blocks';
import { useLocale } from '@/hooks/useLocale';

interface Props {
  label: Localizable<string>;
  entries: CertificateEntry[];
}

export function CertificatesSection({ label, entries }: Props) {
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
        <div key={entry.id} style={{ marginBottom: '6px' }}>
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
      ))}
    </div>
  );
}
