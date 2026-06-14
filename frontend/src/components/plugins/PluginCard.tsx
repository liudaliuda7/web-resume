'use client';

import { Card, CardContent, CardActions, Typography, Button, Chip, Box, Avatar } from '@mui/material';
import { Verified, Download, Extension as ExtIcon } from '@mui/icons-material';
import { PluginManifest } from '@/types/plugin';

interface PluginCardProps {
  manifest: PluginManifest;
  installed: boolean;
  onInstall: () => void;
  onDetail: () => void;
}

const EXECUTION_MODE_LABELS: Record<string, { label: string; color: 'default' | 'primary' | 'warning' }> = {
  api: { label: 'API', color: 'primary' },
  extension: { label: '需要扩展', color: 'warning' },
  hybrid: { label: '混合', color: 'default' },
};

export default function PluginCard({ manifest, installed, onInstall, onDetail }: PluginCardProps) {
  const modeInfo = EXECUTION_MODE_LABELS[manifest.executionMode] || EXECUTION_MODE_LABELS.api;

  return (
    <Card variant="outlined" sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <CardContent sx={{ flex: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
          <Avatar sx={{ bgcolor: 'primary.light', width: 40, height: 40 }}>
            <ExtIcon fontSize="small" />
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                {manifest.name}
              </Typography>
              <Verified sx={{ fontSize: 16, color: 'primary.main' }} />
            </Box>
            <Typography variant="caption" color="text.secondary">
              {manifest.author} · v{manifest.version}
            </Typography>
          </Box>
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5, minHeight: 40 }}>
          {manifest.description}
        </Typography>
        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
          <Chip label={modeInfo.label} size="small" color={modeInfo.color} variant="outlined" />
          {manifest.platforms.map((p) => (
            <Chip key={p} label={p} size="small" variant="outlined" />
          ))}
        </Box>
      </CardContent>
      <CardActions sx={{ px: 2, pb: 2 }}>
        <Button size="small" onClick={onDetail}>
          详情
        </Button>
        <Box sx={{ flex: 1 }} />
        {installed ? (
          <Chip label="已安装" size="small" color="success" variant="outlined" icon={<Download />} />
        ) : (
          <Button variant="contained" size="small" onClick={onInstall}>
            安装
          </Button>
        )}
      </CardActions>
    </Card>
  );
}
