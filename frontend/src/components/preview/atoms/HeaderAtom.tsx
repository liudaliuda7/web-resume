import { HeaderBlockData } from '@/types/blocks';
import { TemplateConfig } from '@/types/template';
import { useLocale } from '@/hooks/useLocale';
import { useResumeStore } from '@/store/useResumeStore';
import { UI } from '@/lib/i18n/uiTranslations';

interface Props {
  data: HeaderBlockData;
}

export function HeaderAtom({ data }: Props) {
  const { t, tContent } = useLocale();
  const config = useResumeStore((s) => s.templateConfig);

  const contactItems = [
    data.email,
    data.phone,
    tContent(data.location),
    data.linkedIn,
    data.website,
  ].filter(Boolean);

  const fullName = tContent(data.fullName) || t(UI.placeholderYourName);

  return (
    <div style={{
      textAlign: 'center',
      marginBottom: '16px',
      borderBottom: '2px solid var(--color-primary)',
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
        justifyContent: 'center',
        gap: '8px',
      }}>
        {contactItems.map((item, i) => (
          <span key={i}>{i > 0 && '| '}{item}</span>
        ))}
      </div>
    </div>
  );
}
