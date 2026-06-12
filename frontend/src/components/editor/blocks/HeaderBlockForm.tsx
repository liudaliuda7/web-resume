'use client';

import { TextField } from '@mui/material';
import { useResumeStore } from '@/store/useResumeStore';
import { HeaderBlockData } from '@/types/blocks';

interface Props {
  blockId: string;
  data: HeaderBlockData;
}

export function HeaderBlockForm({ blockId, data }: Props) {
  const updateBlockData = useResumeStore((s) => s.updateBlockData);

  const update = (field: keyof HeaderBlockData, value: string) => {
    updateBlockData(blockId, (d: HeaderBlockData) => {
      d[field] = value;
    });
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <TextField
        label="Full Name"
        value={data.fullName}
        onChange={(e) => update('fullName', e.target.value)}
        fullWidth
        className="sm:col-span-2"
      />
      <TextField
        label="Email"
        type="email"
        value={data.email}
        onChange={(e) => update('email', e.target.value)}
        fullWidth
      />
      <TextField
        label="Phone"
        value={data.phone}
        onChange={(e) => update('phone', e.target.value)}
        fullWidth
      />
      <TextField
        label="Location"
        value={data.location}
        onChange={(e) => update('location', e.target.value)}
        fullWidth
      />
      <TextField
        label="LinkedIn"
        value={data.linkedIn}
        onChange={(e) => update('linkedIn', e.target.value)}
        fullWidth
      />
      <TextField
        label="Website"
        value={data.website}
        onChange={(e) => update('website', e.target.value)}
        fullWidth
        className="sm:col-span-2"
      />
    </div>
  );
}
