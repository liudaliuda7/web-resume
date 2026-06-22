'use client';

import { LocaleTextField } from '../LocaleTextField';
import { useResumeStore } from '@/store/useResumeStore';
import { TextBlockData } from '@/types/blocks';
import { useLocale } from '@/hooks/useLocale';
import { UI } from '@/lib/i18n/uiTranslations';

interface Props {
  blockId: string;
  data: TextBlockData;
}

export function TextBlockForm({ blockId, data }: Props) {
  const updateBlockData = useResumeStore((s) => s.updateBlockData);
  const { t } = useLocale();

  return (
    <LocaleTextField
      localeValue={data.content}
      onLocaleChange={(v) => updateBlockData(blockId, (d: TextBlockData) => { d.content = v; })}
      fullWidth
      multiline
      rows={4}
      placeholder={t(UI.placeholderTextContent)}
    />
  );
}
