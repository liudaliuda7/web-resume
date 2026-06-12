'use client';

import { TextField, Button, IconButton, Paper } from '@mui/material';
import { Delete, Add } from '@mui/icons-material';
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
            <TextField
              label="Certificate Name"
              value={entry.name}
              onChange={(e) => updateBlockItem(blockId, entry.id, 'name', e.target.value)}
              fullWidth
              className="sm:col-span-2"
            />
            <TextField
              label="Issuer"
              value={entry.issuer}
              onChange={(e) => updateBlockItem(blockId, entry.id, 'issuer', e.target.value)}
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
