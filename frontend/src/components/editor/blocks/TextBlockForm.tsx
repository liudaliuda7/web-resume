'use client';

import { TextField } from '@mui/material';
import { useResumeStore } from '@/store/useResumeStore';
import { TextBlockData } from '@/types/blocks';

interface Props {
  blockId: string;
  data: TextBlockData;
}

export function TextBlockForm({ blockId, data }: Props) {
  const updateBlockData = useResumeStore((s) => s.updateBlockData);

  return (
    <TextField
      value={data.content}
      onChange={(e) =>
        updateBlockData(blockId, (d: TextBlockData) => {
          d.content = e.target.value;
        })
      }
      fullWidth
      multiline
      rows={4}
      placeholder="Enter text content..."
    />
  );
}
