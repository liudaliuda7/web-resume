import { ResumeData } from '@/types/resume';
import { TemplateConfig } from '@/types/template';
import { HeaderBlockData, TagCloudBlockData } from '@/types/blocks';
import { BlockRenderer } from '../BlockRenderer';
import { useLocale } from '@/hooks/useLocale';
import { UI } from '@/lib/i18n/uiTranslations';

export interface LayoutProps {
  data: ResumeData;
  config: TemplateConfig;
}

export function SidebarLayout({ data, config }: LayoutProps) {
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
    { label: 'Email', value: headerData.email },
    { label: 'Phone', value: headerData.phone },
    { label: 'Location', value: tContent(headerData.location) },
    { label: 'LinkedIn', value: headerData.linkedIn },
    { label: 'Website', value: headerData.website },
  ].filter((item) => item.value);

  const visibleBlocks = data.blocks
    .filter((b) => b.type !== 'header' && b.visible)
    .sort((a, b) => a.order - b.order);

  const sidebarBlocks = visibleBlocks.filter((b) => b.type === 'tagCloud');
  const mainBlocks = visibleBlocks.filter((b) => b.type !== 'tagCloud');

  return (
    <div style={{
      ...cssVars,
      fontFamily: 'var(--font-family)',
      fontSize: 'var(--font-body)',
      lineHeight: '1.4',
      color: 'var(--color-text)',
      backgroundColor: 'var(--color-bg)',
      display: 'flex',
      gap: '0',
      margin: '-15mm',
      minHeight: '297mm',
      direction: dir,
    }}>
      {/* Sidebar */}
      <div style={{
        width: '30%',
        backgroundColor: `${config.colors.primary}10`,
        borderRight: isRtl ? 'none' : `2px solid ${config.colors.primary}30`,
        borderLeft: isRtl ? `2px solid ${config.colors.primary}30` : 'none',
        padding: '15mm 12px 15mm 15mm',
        flexShrink: 0,
        order: isRtl ? 1 : 0,
      }}>
        <h1 style={{
          fontSize: `${Math.min(config.font.headingSize, 20)}pt`,
          fontWeight: 700,
          margin: '0 0 16px 0',
          color: 'var(--color-primary)',
          fontFamily: 'var(--font-family)',
          lineHeight: '1.2',
        }}>
          {tContent(headerData.fullName) || t(UI.placeholderYourName)}
        </h1>

        {contactItems.length > 0 && (
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{
              fontSize: '10pt',
              fontWeight: 700,
              textTransform: 'uppercase',
              color: 'var(--color-primary)',
              marginBottom: '8px',
              letterSpacing: '0.5px',
            }}>
              Contact
            </h3>
            {contactItems.map((item, i) => (
              <div key={i} style={{ marginBottom: '6px', fontSize: '9pt' }}>
                <div style={{ color: 'var(--color-secondary)', fontSize: '8pt', textTransform: 'uppercase' }}>
                  {item.label}
                </div>
                <div style={{ color: 'var(--color-text)', wordBreak: 'break-all' }}>
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        )}

        {sidebarBlocks.map((block) => {
          if (block.type === 'tagCloud') {
            const tagData = block.data as TagCloudBlockData;
            if (tagData.categories.length === 0) return null;
            return (
              <div key={block.id} style={{ marginBottom: '16px' }}>
                <h3 style={{
                  fontSize: '10pt',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  color: 'var(--color-primary)',
                  marginBottom: '8px',
                  letterSpacing: '0.5px',
                }}>
                  {tContent(block.label)}
                </h3>
                {tagData.categories.map((cat) => (
                  <div key={cat.id} style={{ marginBottom: '8px' }}>
                    {tContent(cat.category) && (
                      <div style={{ fontWeight: 600, fontSize: '9pt', color: 'var(--color-text)', marginBottom: '2px' }}>
                        {tContent(cat.category)}
                      </div>
                    )}
                    <div style={{ fontSize: '9pt', color: 'var(--color-secondary)' }}>
                      {cat.items.join(', ')}
                    </div>
                  </div>
                ))}
              </div>
            );
          }
          return null;
        })}
      </div>

      {/* Main content */}
      <div style={{
        flex: 1,
        padding: '15mm 15mm 15mm 16px',
      }}>
        {mainBlocks.map((block) => (
          <BlockRenderer key={block.id} block={block} />
        ))}
      </div>
    </div>
  );
}
