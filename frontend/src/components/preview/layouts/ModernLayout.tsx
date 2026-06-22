import { ResumeData } from '@/types/resume';
import { TemplateConfig } from '@/types/template';
import { HeaderBlockData } from '@/types/blocks';
import { BlockRenderer } from '../BlockRenderer';
import { useLocale } from '@/hooks/useLocale';
import { UI } from '@/lib/i18n/uiTranslations';

export interface LayoutProps {
  data: ResumeData;
  config: TemplateConfig;
}

export function ModernLayout({ data, config }: LayoutProps) {
  const { t, tContent, dir } = useLocale();
  const isRtl = dir === 'rtl';

  const cssVars = {
    '--color-primary': config.colors.primary,
    '--color-secondary': config.colors.secondary,
    '--color-text': config.colors.text,
    '--color-bg': config.colors.background,
    '--font-family': `"${config.font.family}", "Inter", sans-serif`,
    '--font-body': `${config.font.bodySize}pt`,
  } as React.CSSProperties;

  const headerBlock = data.blocks.find((b) => b.type === 'header');
  const headerData = (headerBlock?.data || { fullName: '', email: '', phone: '', location: '', linkedIn: '', website: '' }) as HeaderBlockData;

  const contactItems = [
    headerData.email,
    headerData.phone,
    tContent(headerData.location),
    headerData.linkedIn,
    headerData.website,
  ].filter(Boolean);

  const bodyBlocks = data.blocks
    .filter((b) => b.type !== 'header' && b.visible)
    .sort((a, b) => a.order - b.order);

  return (
    <div style={{
      ...cssVars,
      fontFamily: 'var(--font-family)',
      fontSize: 'var(--font-body)',
      lineHeight: '1.5',
      color: 'var(--color-text)',
      backgroundColor: 'var(--color-bg)',
      direction: dir,
      textAlign: isRtl ? 'right' : 'left',
    }}>
      <div style={{
        backgroundColor: config.colors.primary,
        margin: '-15mm -15mm 16px -15mm',
        padding: '24px 15mm 20px 15mm',
      }}>
        <h1 style={{
          fontSize: `${config.font.headingSize}pt`,
          fontWeight: 600,
          margin: '0 0 6px 0',
          color: '#FFFFFF',
          fontFamily: 'var(--font-family)',
          letterSpacing: '0.5px',
          textAlign: isRtl ? 'right' : 'left',
        }}>
          {tContent(headerData.fullName) || t(UI.placeholderYourName)}
        </h1>
        <div style={{
          fontSize: '9.5pt',
          color: 'rgba(255,255,255,0.85)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          justifyContent: isRtl ? 'flex-end' : 'flex-start',
        }}>
          {contactItems.map((item, i) => (
            <span key={i}>{item}</span>
          ))}
        </div>
      </div>

      {bodyBlocks.map((block) => (
        <BlockRenderer key={block.id} block={block} />
      ))}
    </div>
  );
}
