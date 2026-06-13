'use client';

import { LocaleTextField } from '../LocaleTextField';
import { useResumeStore } from '@/store/useResumeStore';
import { TextBlockData } from '@/types/blocks';

interface Props {
  blockId: string;
  data: TextBlockData;
}

export function TextBlockForm({ blockId, data }: Props) {
  const updateBlockData = useResumeStore((s) => s.updateBlockData);

  return (
    <LocaleTextField
      localeValue={data.content}
      onLocaleChange={(v) => updateBlockData(blockId, (d: TextBlockData) => { d.content = v; })}
      fullWidth
      multiline
      rows={4}
      placeholder="Enter text content..."
    />
  );
}
