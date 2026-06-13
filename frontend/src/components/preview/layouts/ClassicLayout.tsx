import { ResumeData } from '@/types/resume';
import { TemplateConfig } from '@/types/template';
import { HeaderBlockData } from '@/types/blocks';
import { HeaderSection } from '../sections/HeaderSection';
import { BlockRenderer } from '../BlockRenderer';
import { useLocale } from '@/hooks/useLocale';

export interface LayoutProps {
  data: ResumeData;
  config: TemplateConfig;
}

export function ClassicLayout({ data, config }: LayoutProps) {
  const { dir } = useLocale();
  const isRtl = dir === 'rtl';

  const cssVars = {
    '--color-primary': config.colors.primary,
    '--color-secondary': config.colors.secondary,
    '--color-text': config.colors.text,
    '--color-bg': config.colors.background,
    '--font-family': `"${config.font.family}", Georgia, serif`,
    '--font-body': `${config.font.bodySize}pt`,
  } as React.CSSProperties;

  const headerBlock = data.blocks.find((b) => b.type === 'header');
  const bodyBlocks = data.blocks
    .filter((b) => b.type !== 'header' && b.visible)
    .sort((a, b) => a.order - b.order);

  return (
    <div style={{
      ...cssVars,
      fontFamily: 'var(--font-family)',
      fontSize: 'var(--font-body)',
      lineHeight: '1.4',
      color: 'var(--color-text)',
      backgroundColor: 'var(--color-bg)',
      direction: dir,
      textAlign: isRtl ? 'right' : 'left',
    }}>
      {headerBlock && (
        <HeaderSection personalInfo={headerBlock.data as HeaderBlockData} config={config} variant="centered" />
      )}
      {bodyBlocks.map((block) => (
        <BlockRenderer key={block.id} block={block} />
      ))}
    </div>
  );
}
