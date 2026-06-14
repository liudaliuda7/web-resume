'use client';

import { Chip } from '@mui/material';
import { Sync, CloudDone, CloudQueue, ErrorOutlined } from '@mui/icons-material';
import { useSyncStore } from '@/store/useSyncStore';
import { useResumeStore } from '@/store/useResumeStore';
import { useNetworkStore } from '@/store/useNetworkStore';

export function SyncStatusBadge() {
  const currentResumeId = useResumeStore((s) => s.currentResumeId);
  const isOnline = useNetworkStore((s) => s.isOnline);
  const syncs = useSyncStore((s) => s.syncs);

  if (!currentResumeId) return null;

  const syncState = syncs[String(currentResumeId)];
  if (!syncState) return null;

  if (!isOnline && syncState.pendingCount > 0) {
    return (
      <Chip
        icon={<CloudQueue sx={{ fontSize: 16 }} />}
        label={`${syncState.pendingCount} pending`}
        size="small"
        color="warning"
        variant="outlined"
        sx={{ ml: 1 }}
      />
    );
  }

  if (syncState.status === 'syncing') {
    return (
      <Chip
        icon={<Sync sx={{ fontSize: 16, animation: 'spin 1s linear infinite' }} />}
        label="Syncing"
        size="small"
        color="info"
        variant="outlined"
        sx={{ ml: 1, '@keyframes spin': { from: { transform: 'rotate(0deg)' }, to: { transform: 'rotate(360deg)' } } }}
      />
    );
  }

  if (syncState.status === 'error') {
    return (
      <Chip
        icon={<ErrorOutlined sx={{ fontSize: 16 }} />}
        label="Sync error"
        size="small"
        color="error"
        variant="outlined"
        sx={{ ml: 1 }}
      />
    );
  }

  if (syncState.lastSyncedAt && syncState.pendingCount === 0) {
    return (
      <Chip
        icon={<CloudDone sx={{ fontSize: 16 }} />}
        label="Synced"
        size="small"
        color="success"
        variant="outlined"
        sx={{ ml: 1 }}
      />
    );
  }

  return null;
}
