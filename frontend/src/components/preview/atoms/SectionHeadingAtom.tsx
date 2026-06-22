import { Localizable } from '@/types/blocks';
import { useLocale } from '@/hooks/useLocale';

interface Props {
  label: Localizable<string>;
}

export function SectionHeadingAtom({ label }: Props) {
  const { tContent } = useLocale();

  return (
    <h2 style={{
      fontSize: '12pt',
      fontWeight: 700,
      textTransform: 'uppercase',
      borderBottom: '1px solid #D1D5DB',
      paddingBottom: '2px',
      marginBottom: '6px',
      marginTop: 0,
      color: 'var(--color-primary)',
      fontFamily: 'var(--font-family)',
    }}>
      {tContent(label)}
    </h2>
  );
}
