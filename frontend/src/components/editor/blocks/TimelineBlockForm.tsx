'use client';

import { TextField, Button, IconButton, Paper } from '@mui/material';
import { Delete, Add } from '@mui/icons-material';
import { useResumeStore } from '@/store/useResumeStore';
import { TimelineBlockData, TimelineEntry } from '@/types/blocks';

interface Props {
  blockId: string;
  data: TimelineBlockData;
}

const VARIANT_LABELS: Record<string, { title: string; subtitle: string; meta?: string }> = {
  work: { title: 'Position', subtitle: 'Company' },
  education: { title: 'Degree / Field', subtitle: 'Institution', meta: 'GPA' },
  generic: { title: 'Title', subtitle: 'Organization' },
};

export function TimelineBlockForm({ blockId, data }: Props) {
  const addBlockItem = useResumeStore((s) => s.addBlockItem);
  const removeBlockItem = useResumeStore((s) => s.removeBlockItem);
  const updateBlockItem = useResumeStore((s) => s.updateBlockItem);

  const labels = VARIANT_LABELS[data.variant] || VARIANT_LABELS.generic;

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
              label={labels.title}
              value={entry.title}
              onChange={(e) => updateBlockItem(blockId, entry.id, 'title', e.target.value)}
              fullWidth
            />
            <TextField
              label={labels.subtitle}
              value={entry.subtitle}
              onChange={(e) => updateBlockItem(blockId, entry.id, 'subtitle', e.target.value)}
              fullWidth
            />
            <TextField
              label="Start Date"
              value={entry.startDate}
              onChange={(e) => updateBlockItem(blockId, entry.id, 'startDate', e.target.value)}
              placeholder="YYYY-MM"
              fullWidth
            />
            <TextField
              label="End Date"
              value={entry.endDate}
              onChange={(e) => updateBlockItem(blockId, entry.id, 'endDate', e.target.value)}
              placeholder="YYYY-MM or Present"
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
            <TextField
              label="Description"
              value={entry.description}
              onChange={(e) => updateBlockItem(blockId, entry.id, 'description', e.target.value)}
              fullWidth
              multiline
              rows={3}
              className="sm:col-span-2"
              helperText="One bullet point per line"
            />
          </div>
        </Paper>
      ))}
      <Button startIcon={<Add />} onClick={() => addBlockItem(blockId)} variant="outlined" size="small">
        Add Entry
      </Button>
    </div>
  );
}
