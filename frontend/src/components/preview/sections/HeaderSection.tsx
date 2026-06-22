import { HeaderBlockData, Localizable } from '@/types/blocks';
import { TemplateConfig } from '@/types/template';
import { useLocale } from '@/hooks/useLocale';
import { UI } from '@/lib/i18n/uiTranslations';

interface Props {
  personalInfo: HeaderBlockData;
  config: TemplateConfig;
  variant?: 'centered' | 'left' | 'compact';
}

export function HeaderSection({ personalInfo, config, variant = 'centered' }: Props) {
  const { t, tContent } = useLocale();

  const contactItems = [
    personalInfo.email,
    personalInfo.phone,
    tContent(personalInfo.location),
    personalInfo.linkedIn,
    personalInfo.website,
  ].filter(Boolean);

  const fullName = tContent(personalInfo.fullName) || t(UI.placeholderYourName);

  if (variant === 'compact') {
    return (
      <div style={{ marginBottom: '12px' }}>
        <h1 style={{
          fontSize: `${config.font.headingSize}pt`,
          fontWeight: 700,
          margin: '0 0 4px 0',
          color: 'var(--color-text)',
          fontFamily: 'var(--font-family)',
        }}>
          {fullName}
        </h1>
        <div style={{ fontSize: '9pt', color: 'var(--color-secondary)', lineHeight: '1.4' }}>
          {contactItems.map((item, i) => (
            <span key={i}>{i > 0 && ' | '}{item}</span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{
      textAlign: variant === 'centered' ? 'center' : 'left',
      marginBottom: '16px',
      borderBottom: `2px solid var(--color-primary)`,
      paddingBottom: '12px',
    }}>
      <h1 style={{
        fontSize: `${config.font.headingSize}pt`,
        fontWeight: 700,
        margin: '0 0 4px 0',
        color: 'var(--color-text)',
        fontFamily: 'var(--font-family)',
      }}>
        {fullName}
      </h1>
      <div style={{
        fontSize: '9.5pt',
        color: 'var(--color-secondary)',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: variant === 'centered' ? 'center' : 'flex-start',
        gap: '8px',
      }}>
        {contactItems.map((item, i) => (
          <span key={i}>{i > 0 && '| '}{item}</span>
        ))}
      </div>
    </div>
  );
}
