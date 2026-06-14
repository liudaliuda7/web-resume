'use client';

import { Chip } from '@mui/material';
import { Extension, ExtensionOff } from '@mui/icons-material';
import { usePluginStore } from '@/store/usePluginStore';

export default function ExtensionStatusIndicator() {
  const { extensionConnected } = usePluginStore();

  return (
    <Chip
      icon={extensionConnected ? <Extension /> : <ExtensionOff />}
      label={extensionConnected ? '扩展已连接' : '扩展未连接'}
      size="small"
      color={extensionConnected ? 'success' : 'default'}
      variant="outlined"
    />
  );
}
