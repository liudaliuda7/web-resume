import { TagCloudCategory, Localizable } from '@/types/blocks';
import { useLocale } from '@/hooks/useLocale';

interface Props {
  label: Localizable<string>;
  categories: TagCloudCategory[];
}

export function TagCloudSection({ label, categories }: Props) {
  const { tContent } = useLocale();
  if (categories.length === 0) return null;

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
      {categories.map((cat) => (
        <div key={cat.id} style={{ marginBottom: '4px', fontSize: 'var(--font-body)', color: 'var(--color-text)' }}>
          {tContent(cat.category) && <strong>{tContent(cat.category)}: </strong>}
          {cat.items.join(', ')}
        </div>
      ))}
    </div>
  );
}
