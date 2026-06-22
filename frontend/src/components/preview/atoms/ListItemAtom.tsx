import { ListItem } from '@/types/blocks';
import { useLocale } from '@/hooks/useLocale';

interface Props {
  item: ListItem;
}

export function ListItemAtom({ item }: Props) {
  const { tContent } = useLocale();

  return (
    <div style={{
      paddingLeft: '18px',
      position: 'relative',
      marginBottom: '3px',
      fontSize: 'var(--font-body)',
      color: 'var(--color-text)',
    }}>
      <span style={{ position: 'absolute', left: '6px' }}>&bull;</span>
      {tContent(item.text)}
    </div>
  );
}
