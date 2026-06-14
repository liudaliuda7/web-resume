'use client';

import { Chip } from '@mui/material';
import { CloudOff } from '@mui/icons-material';
import { useNetworkStore } from '@/store/useNetworkStore';

export function OfflineIndicator() {
  const isOnline = useNetworkStore((s) => s.isOnline);

  if (isOnline) return null;

  return (
    <Chip
      icon={<CloudOff sx={{ fontSize: 16 }} />}
      label="Offline"
      size="small"
      color="error"
      variant="outlined"
      sx={{ ml: 1 }}
    />
  );
}
