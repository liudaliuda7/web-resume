import { ListItem, Localizable } from '@/types/blocks';
import { useLocale } from '@/hooks/useLocale';

interface Props {
  label: Localizable<string>;
  items: ListItem[];
}

export function ListSection({ label, items }: Props) {
  const { tContent } = useLocale();
  if (items.length === 0) return null;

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
      <ul style={{ margin: 0, paddingLeft: '18px', fontSize: 'var(--font-body)', color: 'var(--color-text)' }}>
        {items.map((item) => (
          <li key={item.id} style={{ marginBottom: '3px' }}>{tContent(item.text)}</li>
        ))}
      </ul>
    </div>
  );
}
