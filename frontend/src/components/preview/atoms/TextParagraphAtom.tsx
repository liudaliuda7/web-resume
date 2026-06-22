import { Localizable } from '@/types/blocks';
import { useLocale } from '@/hooks/useLocale';

interface Props {
  content: Localizable<string>;
}

export function TextParagraphAtom({ content }: Props) {
  const { tContent } = useLocale();
  const text = tContent(content);
  const paragraphs = text.split('\n\n').filter(Boolean);
  const displayTexts = paragraphs.length > 0 ? paragraphs : [text];

  return (
    <>
      {displayTexts.map((para, i) => (
        <p key={i} style={{
          margin: i > 0 ? '2px 0 6px 0' : '0 0 6px 0',
          fontSize: 'var(--font-body)',
          color: 'var(--color-text)',
          lineHeight: 'var(--line-height, 1.4)',
        }}>
          {para}
        </p>
      ))}
    </>
  );
}
