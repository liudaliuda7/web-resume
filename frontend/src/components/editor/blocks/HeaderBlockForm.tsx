'use client';

import { TextField } from '@mui/material';
import { LocaleTextField } from '../LocaleTextField';
import { useResumeStore } from '@/store/useResumeStore';
import { HeaderBlockData } from '@/types/blocks';
import { useLocale } from '@/hooks/useLocale';
import { UI } from '@/lib/i18n/uiTranslations';

interface Props {
  blockId: string;
  data: HeaderBlockData;
}

export function HeaderBlockForm({ blockId, data }: Props) {
  const updateBlockData = useResumeStore((s) => s.updateBlockData);
  const { t } = useLocale();

  const updatePlain = (field: 'email' | 'phone' | 'linkedIn' | 'website', value: string) => {
    updateBlockData(blockId, (d: HeaderBlockData) => {
      d[field] = value;
    });
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <LocaleTextField
        label={t(UI.fieldFullName)}
        localeValue={data.fullName}
        onLocaleChange={(v) => updateBlockData(blockId, (d: HeaderBlockData) => { d.fullName = v; })}
        fullWidth
        className="sm:col-span-2"
      />
      <TextField
        label={t(UI.fieldEmail)}
        type="email"
        value={data.email}
        onChange={(e) => updatePlain('email', e.target.value)}
        fullWidth
      />
      <TextField
        label={t(UI.fieldPhone)}
        value={data.phone}
        onChange={(e) => updatePlain('phone', e.target.value)}
        fullWidth
      />
      <LocaleTextField
        label={t(UI.fieldLocation)}
        localeValue={data.location}
        onLocaleChange={(v) => updateBlockData(blockId, (d: HeaderBlockData) => { d.location = v; })}
        fullWidth
      />
      <TextField
        label={t(UI.fieldLinkedIn)}
        value={data.linkedIn}
        onChange={(e) => updatePlain('linkedIn', e.target.value)}
        fullWidth
      />
      <TextField
        label={t(UI.fieldWebsite)}
        value={data.website}
        onChange={(e) => updatePlain('website', e.target.value)}
        fullWidth
        className="sm:col-span-2"
      />
    </div>
  );
}
