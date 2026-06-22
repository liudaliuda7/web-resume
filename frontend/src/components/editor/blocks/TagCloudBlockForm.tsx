'use client';

import { TextField, Button, IconButton, Paper, Chip } from '@mui/material';
import { Delete, Add } from '@mui/icons-material';
import { LocaleTextField } from '../LocaleTextField';
import { useResumeStore } from '@/store/useResumeStore';
import { TagCloudBlockData } from '@/types/blocks';
import { useLocale } from '@/hooks/useLocale';
import { UI } from '@/lib/i18n/uiTranslations';
import { useState } from 'react';

interface Props {
  blockId: string;
  data: TagCloudBlockData;
}

export function TagCloudBlockForm({ blockId, data }: Props) {
  const addBlockItem = useResumeStore((s) => s.addBlockItem);
  const removeBlockItem = useResumeStore((s) => s.removeBlockItem);
  const updateBlockData = useResumeStore((s) => s.updateBlockData);
  const { t } = useLocale();
  const [inputValues, setInputValues] = useState<Record<string, string>>({});

  const handleKeyDown = (categoryId: string, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const value = inputValues[categoryId]?.trim();
      if (value) {
        updateBlockData(blockId, (d: TagCloudBlockData) => {
          const cat = d.categories.find((c) => c.id === categoryId);
          if (cat && !cat.items.includes(value)) {
            cat.items.push(value);
          }
        });
        setInputValues((prev) => ({ ...prev, [categoryId]: '' }));
      }
    }
  };

  const removeItem = (categoryId: string, item: string) => {
    updateBlockData(blockId, (d: TagCloudBlockData) => {
      const cat = d.categories.find((c) => c.id === categoryId);
      if (cat) {
        cat.items = cat.items.filter((i) => i !== item);
      }
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {data.categories.map((cat) => (
        <Paper key={cat.id} variant="outlined" className="p-4 relative">
          <IconButton
            size="small"
            onClick={() => removeBlockItem(blockId, cat.id)}
            className="absolute top-2 right-2"
            color="error"
          >
            <Delete fontSize="small" />
          </IconButton>
          <div className="flex flex-col gap-3 pr-8">
            <LocaleTextField
              label={t(UI.fieldCategory)}
              localeValue={cat.category}
              onLocaleChange={(v) => updateBlockData(blockId, (d: TagCloudBlockData) => {
                const c = d.categories.find((c2) => c2.id === cat.id);
                if (c) c.category = v;
              })}
              fullWidth
            />
            <TextField
              label={t(UI.addSkillPlaceholder)}
              value={inputValues[cat.id] || ''}
              onChange={(e) => setInputValues((prev) => ({ ...prev, [cat.id]: e.target.value }))}
              onKeyDown={(e) => handleKeyDown(cat.id, e as any)}
              fullWidth
            />
            <div className="flex flex-wrap gap-1">
              {cat.items.map((item) => (
                <Chip
                  key={item}
                  label={item}
                  size="small"
                  onDelete={() => removeItem(cat.id, item)}
                />
              ))}
            </div>
          </div>
        </Paper>
      ))}
      <Button startIcon={<Add />} onClick={() => addBlockItem(blockId)} variant="outlined" size="small">
        {t(UI.addCategory)}
      </Button>
    </div>
  );
}
