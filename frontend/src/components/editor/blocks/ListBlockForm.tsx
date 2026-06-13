'use client';

import { Button, IconButton } from '@mui/material';
import { Delete, Add } from '@mui/icons-material';
import { LocaleTextField } from '../LocaleTextField';
import { useResumeStore } from '@/store/useResumeStore';
import { ListBlockData } from '@/types/blocks';

interface Props {
  blockId: string;
  data: ListBlockData;
}

export function ListBlockForm({ blockId, data }: Props) {
  const addBlockItem = useResumeStore((s) => s.addBlockItem);
  const removeBlockItem = useResumeStore((s) => s.removeBlockItem);
  const updateBlockData = useResumeStore((s) => s.updateBlockData);

  return (
    <div className="flex flex-col gap-3">
      {data.items.map((item) => (
        <div key={item.id} className="flex items-center gap-2">
          <LocaleTextField
            localeValue={item.text}
            onLocaleChange={(v) => updateBlockData(blockId, (d: ListBlockData) => {
              const i = d.items.find((it) => it.id === item.id);
              if (i) i.text = v;
            })}
            fullWidth
            size="small"
            placeholder="List item..."
          />
          <IconButton size="small" onClick={() => removeBlockItem(blockId, item.id)} color="error">
            <Delete fontSize="small" />
          </IconButton>
        </div>
      ))}
      <Button startIcon={<Add />} onClick={() => addBlockItem(blockId)} variant="outlined" size="small">
        Add Item
      </Button>
    </div>
  );
}
