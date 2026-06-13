'use client';

import { TextField, Button, IconButton, Paper } from '@mui/material';
import { Delete, Add } from '@mui/icons-material';
import { LocaleTextField } from '../LocaleTextField';
import { useResumeStore } from '@/store/useResumeStore';
import { CertificatesBlockData } from '@/types/blocks';

interface Props {
  blockId: string;
  data: CertificatesBlockData;
}

export function CertificatesBlockForm({ blockId, data }: Props) {
  const addBlockItem = useResumeStore((s) => s.addBlockItem);
  const removeBlockItem = useResumeStore((s) => s.removeBlockItem);
  const updateBlockItem = useResumeStore((s) => s.updateBlockItem);
  const updateBlockData = useResumeStore((s) => s.updateBlockData);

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
              label="Certificate Name"
              localeValue={entry.name}
              onLocaleChange={(v) => updateBlockData(blockId, (d: CertificatesBlockData) => {
                const en = d.entries.find((e) => e.id === entry.id);
                if (en) en.name = v;
              })}
              fullWidth
              className="sm:col-span-2"
            />
            <LocaleTextField
              label="Issuer"
              localeValue={entry.issuer}
              onLocaleChange={(v) => updateBlockData(blockId, (d: CertificatesBlockData) => {
                const en = d.entries.find((e) => e.id === entry.id);
                if (en) en.issuer = v;
              })}
              fullWidth
            />
            <TextField
              label="Date"
              value={entry.date}
              onChange={(e) => updateBlockItem(blockId, entry.id, 'date', e.target.value)}
              placeholder="YYYY-MM"
              fullWidth
            />
            <TextField
              label="URL"
              value={entry.url || ''}
              onChange={(e) => updateBlockItem(blockId, entry.id, 'url', e.target.value)}
              fullWidth
              className="sm:col-span-2"
            />
          </div>
        </Paper>
      ))}
      <Button startIcon={<Add />} onClick={() => addBlockItem(blockId)} variant="outlined" size="small">
        Add Certificate
      </Button>
    </div>
  );
}
