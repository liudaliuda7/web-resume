'use client';

import { useEffect, useState } from 'react';
import {
  Box, Container, Typography, Tabs, Tab, TextField, InputAdornment, AppBar, Toolbar, Button, IconButton, Snackbar, Alert,
} from '@mui/material';
import { Search, ArrowBack, Extension } from '@mui/icons-material';
import { usePluginStore } from '@/store/usePluginStore';
import PluginCard from './PluginCard';
import InstalledPluginsList from './InstalledPluginsList';
import PluginDetailDialog from './PluginDetailDialog';
import { PluginManifest } from '@/types/plugin';

export default function PluginMarketplace() {
  const {
    marketplacePlugins, plugins, marketplaceLoading,
    fetchMarketplace, fetchInstalled, installPlugin, checkExtensionStatus,
  } = usePluginStore();

  const [tab, setTab] = useState(0);
  const [search, setSearch] = useState('');
  const [detailPlugin, setDetailPlugin] = useState<PluginManifest | null>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchMarketplace();
    fetchInstalled();
    checkExtensionStatus();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauth = params.get('oauth');
    if (oauth === 'success') {
      setSnackbar({ open: true, message: '平台授权成功', severity: 'success' });
      fetchInstalled();
      window.history.replaceState({}, '', '/plugins');
    } else if (oauth === 'error' || oauth === 'invalid_state') {
      setSnackbar({ open: true, message: '授权失败，请重试', severity: 'error' });
      window.history.replaceState({}, '', '/plugins');
    }
  }, []);

  const filteredPlugins = marketplacePlugins.filter(
    (p) => p.name.toLowerCase().includes(search.toLowerCase()) ||
           p.description.toLowerCase().includes(search.toLowerCase())
  );

  const installedIds = new Set(plugins.map((p) => p.id));

  const handleInstall = async (pluginId: string) => {
    try {
      await installPlugin(pluginId);
      setSnackbar({ open: true, message: '插件安装成功', severity: 'success' });
    } catch (err: any) {
      setSnackbar({ open: true, message: err?.response?.data?.message || '安装失败', severity: 'error' });
    }
  };

  return (
    <Box>
      <AppBar position="static" color="default" elevation={1} sx={{ bgcolor: 'white' }}>
        <Toolbar>
          <IconButton edge="start" onClick={() => window.location.href = '/editor'} sx={{ mr: 1 }}>
            <ArrowBack />
          </IconButton>
          <Extension sx={{ mr: 1, color: 'primary.main' }} />
          <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
            插件市场
          </Typography>
          <Box sx={{ flex: 1 }} />
          <Button size="small" onClick={() => window.location.href = '/editor'}>
            返回编辑器
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ mb: 3 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="搜索插件..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Box>

        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
          <Tab label="发现插件" />
          <Tab label={`已安装 (${plugins.length})`} />
        </Tabs>

        {tab === 0 && (
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 3 }}>
            {filteredPlugins.map((plugin) => (
              <PluginCard
                key={plugin.id}
                manifest={plugin}
                installed={installedIds.has(plugin.id)}
                onInstall={() => handleInstall(plugin.id)}
                onDetail={() => setDetailPlugin(plugin)}
              />
            ))}
            {!marketplaceLoading && filteredPlugins.length === 0 && (
              <Typography color="text.secondary" sx={{ gridColumn: '1 / -1', textAlign: 'center', py: 8 }}>
                没有找到匹配的插件
              </Typography>
            )}
          </Box>
        )}

        {tab === 1 && <InstalledPluginsList />}
      </Container>

      <PluginDetailDialog
        plugin={detailPlugin}
        installed={detailPlugin ? installedIds.has(detailPlugin.id) : false}
        onClose={() => setDetailPlugin(null)}
        onInstall={() => detailPlugin && handleInstall(detailPlugin.id)}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
      >
        <Alert severity={snackbar.severity} variant="filled">
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
