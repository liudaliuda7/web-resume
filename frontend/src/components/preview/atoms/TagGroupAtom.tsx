import { TagCloudCategory } from '@/types/blocks';
import { useLocale } from '@/hooks/useLocale';

interface Props {
  category: TagCloudCategory;
}

export function TagGroupAtom({ category }: Props) {
  const { tContent } = useLocale();

  return (
    <div style={{ marginBottom: '4px', fontSize: 'var(--font-body)', color: 'var(--color-text)' }}>
      {tContent(category.category) && <strong>{tContent(category.category)}: </strong>}
      {category.items.join(', ')}
    </div>
  );
}
