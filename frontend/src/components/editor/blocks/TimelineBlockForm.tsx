'use client';

import { TextField, Button, IconButton, Paper } from '@mui/material';
import { Delete, Add } from '@mui/icons-material';
import { LocaleTextField } from '../LocaleTextField';
import { useResumeStore } from '@/store/useResumeStore';
import { TimelineBlockData, TimelineEntry } from '@/types/blocks';
import { setLocaleValue } from '@/lib/i18n/resolveLocale';
import { useI18nStore } from '@/store/useI18nStore';
import { useLocale } from '@/hooks/useLocale';
import { UI } from '@/lib/i18n/uiTranslations';

interface Props {
  blockId: string;
  data: TimelineBlockData;
}

function getVariantLabels(variant: string, t: (v: import('@/types/blocks').Localizable) => string) {
  switch (variant) {
    case 'work':
      return { title: t(UI.fieldPosition), subtitle: t(UI.fieldCompany) };
    case 'education':
      return { title: t(UI.fieldDegree), subtitle: t(UI.fieldInstitution), meta: t(UI.fieldGpa) };
    default:
      return { title: t(UI.fieldTitle), subtitle: t(UI.fieldOrganization) };
  }
}

export function TimelineBlockForm({ blockId, data }: Props) {
  const addBlockItem = useResumeStore((s) => s.addBlockItem);
  const removeBlockItem = useResumeStore((s) => s.removeBlockItem);
  const updateBlockItem = useResumeStore((s) => s.updateBlockItem);
  const updateBlockData = useResumeStore((s) => s.updateBlockData);
  const currentLocale = useI18nStore((s) => s.currentLocale);
  const { t } = useLocale();

  const labels = getVariantLabels(data.variant, t);

  const updateLocaleField = (entryId: string, field: 'title' | 'subtitle' | 'description', value: string) => {
    updateBlockData(blockId, (d: TimelineBlockData) => {
      const entry = d.entries.find((e) => e.id === entryId);
      if (entry) {
        entry[field] = setLocaleValue(entry[field], currentLocale, value);
      }
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {data.entries.map((entry) => (
        <Paper key={entry.id} variant="outlined" className="p-4 relative">
          <IconButton
            size="small"
            onClick={() => removeBlockItem(blockId, entry.id)}
            className="absolute top-2 right-2"
            color="error"
          >
            <Delete fontSize="small" />
          </IconButton>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-8">
            <LocaleTextField
              label={labels.title}
              localeValue={entry.title}
              onLocaleChange={(v) => updateBlockData(blockId, (d: TimelineBlockData) => {
                const e = d.entries.find((en) => en.id === entry.id);
                if (e) e.title = v;
              })}
              fullWidth
            />
            <LocaleTextField
              label={labels.subtitle}
              localeValue={entry.subtitle}
              onLocaleChange={(v) => updateBlockData(blockId, (d: TimelineBlockData) => {
                const e = d.entries.find((en) => en.id === entry.id);
                if (e) e.subtitle = v;
              })}
              fullWidth
            />
            <TextField
              label={t(UI.fieldStartDate)}
              value={entry.startDate}
              onChange={(e) => updateBlockItem(blockId, entry.id, 'startDate', e.target.value)}
              placeholder="YYYY-MM"
              fullWidth
            />
            <TextField
              label={t(UI.fieldEndDate)}
              value={entry.endDate}
              onChange={(e) => updateBlockItem(blockId, entry.id, 'endDate', e.target.value)}
              placeholder="YYYY-MM"
              fullWidth
            />
            {labels.meta && (
              <TextField
                label={labels.meta}
                value={entry.meta || ''}
                onChange={(e) => updateBlockItem(blockId, entry.id, 'meta', e.target.value)}
                fullWidth
              />
            )}
            <LocaleTextField
              label={t(UI.fieldDescription)}
              localeValue={entry.description}
              onLocaleChange={(v) => updateBlockData(blockId, (d: TimelineBlockData) => {
                const e = d.entries.find((en) => en.id === entry.id);
                if (e) e.description = v;
              })}
              fullWidth
              multiline
              rows={3}
              className="sm:col-span-2"
              helperText={t(UI.fieldDescription)}
            />
          </div>
        </Paper>
      ))}
      <Button startIcon={<Add />} onClick={() => addBlockItem(blockId)} variant="outlined" size="small">
        {t(UI.addEntry)}
      </Button>
    </div>
  );
}
