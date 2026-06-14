'use client';

import { useState } from 'react';
import { Box, Button, TextField, Typography, Alert, CircularProgress } from '@mui/material';
import { PlayArrow } from '@mui/icons-material';
import { usePluginStore } from '@/store/usePluginStore';
import { InstalledPlugin, PluginExecuteResult } from '@/types/plugin';

interface PluginExecutionPanelProps {
  plugin: InstalledPlugin;
}

export default function PluginExecutionPanel({ plugin }: PluginExecutionPanelProps) {
  const { executePlugin } = usePluginStore();
  const [jobUrl, setJobUrl] = useState('');
  const [executing, setExecuting] = useState(false);
  const [result, setResult] = useState<PluginExecuteResult | null>(null);

  const handleSubmit = async () => {
    setExecuting(true);
    setResult(null);
    try {
      const res = await executePlugin(plugin.id, 'submit-resume', { jobUrl: jobUrl || undefined });
      setResult(res);
    } catch (err: any) {
      setResult({ success: false, error: err?.response?.data?.error || err?.message || '执行失败' });
    } finally {
      setExecuting(false);
    }
  };

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600 }}>一键投递</Typography>
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end', mb: 1.5 }}>
        <TextField
          size="small"
          fullWidth
          label="职位链接（可选）"
          placeholder="粘贴目标职位 URL..."
          value={jobUrl}
          onChange={(e) => setJobUrl(e.target.value)}
        />
        <Button
          variant="contained"
          startIcon={executing ? <CircularProgress size={16} /> : <PlayArrow />}
          onClick={handleSubmit}
          disabled={executing || !plugin.oauthConnected && plugin.manifest.executionMode === 'api'}
          sx={{ minWidth: 100 }}
        >
          投递
        </Button>
      </Box>

      {!plugin.oauthConnected && plugin.manifest.executionMode === 'api' && (
        <Alert severity="warning" sx={{ mb: 1 }}>
          请先连接平台账号后再投递
        </Alert>
      )}

      {result && (
        <Alert severity={result.success ? 'success' : 'error'} sx={{ mt: 1 }}>
          {result.success ? result.message || '投递成功' : result.error || '投递失败'}
          {result.platformJobId && (
            <Typography variant="caption" component="span" sx={{ display: 'block' }}>
              平台 ID: {result.platformJobId}
            </Typography>
          )}
        </Alert>
      )}
    </Box>
  );
}
