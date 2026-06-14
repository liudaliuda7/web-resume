'use client';

import { Button, CircularProgress } from '@mui/material';
import { Link as LinkIcon, LinkOff } from '@mui/icons-material';
import { InstalledPlugin } from '@/types/plugin';
import { usePluginStore } from '@/store/usePluginStore';
import api from '@/lib/api';
import { useState } from 'react';

interface OAuthConnectionButtonProps {
  plugin: InstalledPlugin;
}

export default function OAuthConnectionButton({ plugin }: OAuthConnectionButtonProps) {
  const { setOAuthConnected } = usePluginStore();
  const [loading, setLoading] = useState(false);

  const handleConnect = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/plugins/${plugin.id}/oauth/authorize`);
      const { authorizationUrl } = res.data;
      if (authorizationUrl) {
        window.location.href = authorizationUrl;
      }
    } catch {
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    setLoading(true);
    try {
      await api.delete(`/plugins/${plugin.id}/oauth`);
      setOAuthConnected(plugin.id, false);
    } finally {
      setLoading(false);
    }
  };

  if (plugin.oauthConnected) {
    return (
      <Button
        variant="outlined"
        color="error"
        size="small"
        startIcon={loading ? <CircularProgress size={16} /> : <LinkOff />}
        onClick={handleDisconnect}
        disabled={loading}
      >
        断开 {plugin.manifest.oauth?.provider} 连接
      </Button>
    );
  }

  return (
    <Button
      variant="contained"
      size="small"
      startIcon={loading ? <CircularProgress size={16} /> : <LinkIcon />}
      onClick={handleConnect}
      disabled={loading}
    >
      连接 {plugin.manifest.oauth?.provider} 账号
    </Button>
  );
}
