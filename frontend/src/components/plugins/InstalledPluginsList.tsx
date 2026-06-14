'use client';

import { Box, Card, CardContent, Typography, IconButton, Switch, Chip, Button, Tooltip } from '@mui/material';
import { Delete, Settings, PlayArrow, LinkOff, Link as LinkIcon } from '@mui/icons-material';
import { usePluginStore } from '@/store/usePluginStore';
import { InstalledPlugin } from '@/types/plugin';
import PluginSettingsForm from './PluginSettingsForm';
import PluginExecutionPanel from './PluginExecutionPanel';
import OAuthConnectionButton from './OAuthConnectionButton';
import ExtensionStatusIndicator from './ExtensionStatusIndicator';
import { useState } from 'react';

export default function InstalledPluginsList() {
  const { plugins, uninstallPlugin, activatePlugin, deactivatePlugin } = usePluginStore();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (plugins.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Typography color="text.secondary">还没有安装任何插件</Typography>
        <Typography variant="caption" color="text.secondary">
          去「发现插件」tab 安装你需要的插件
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {plugins.map((plugin) => (
        <InstalledPluginRow
          key={plugin.id}
          plugin={plugin}
          expanded={expandedId === plugin.id}
          onToggleExpand={() => setExpandedId(expandedId === plugin.id ? null : plugin.id)}
          onActivate={() => activatePlugin(plugin.id)}
          onDeactivate={() => deactivatePlugin(plugin.id)}
          onUninstall={() => uninstallPlugin(plugin.id)}
        />
      ))}
    </Box>
  );
}

interface PluginRowProps {
  plugin: InstalledPlugin;
  expanded: boolean;
  onToggleExpand: () => void;
  onActivate: () => void;
  onDeactivate: () => void;
  onUninstall: () => void;
}

function InstalledPluginRow({ plugin, expanded, onToggleExpand, onActivate, onDeactivate, onUninstall }: PluginRowProps) {
  const isActive = plugin.status === 'active';

  return (
    <Card variant="outlined">
      <CardContent sx={{ pb: expanded ? 1 : undefined }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ flex: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                {plugin.manifest.name}
              </Typography>
              <Chip
                label={plugin.status === 'active' ? '运行中' : plugin.status === 'disabled' ? '已禁用' : '已安装'}
                size="small"
                color={plugin.status === 'active' ? 'success' : 'default'}
                variant="outlined"
              />
              {plugin.manifest.executionMode === 'extension' && <ExtensionStatusIndicator />}
            </Box>
            <Typography variant="caption" color="text.secondary">
              {plugin.lastUsedAt ? `上次使用: ${new Date(plugin.lastUsedAt).toLocaleString()}` : '尚未使用'}
            </Typography>
          </Box>

          <Tooltip title={isActive ? '禁用' : '启用'}>
            <Switch
              checked={isActive}
              onChange={() => isActive ? onDeactivate() : onActivate()}
              size="small"
            />
          </Tooltip>

          <Tooltip title="设置">
            <IconButton size="small" onClick={onToggleExpand}>
              <Settings />
            </IconButton>
          </Tooltip>

          <Tooltip title="卸载">
            <IconButton size="small" color="error" onClick={onUninstall}>
              <Delete />
            </IconButton>
          </Tooltip>
        </Box>

        {expanded && (
          <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
            {plugin.manifest.oauth && (
              <Box sx={{ mb: 2 }}>
                <OAuthConnectionButton plugin={plugin} />
              </Box>
            )}

            {plugin.manifest.settings && plugin.manifest.settings.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <PluginSettingsForm plugin={plugin} />
              </Box>
            )}

            {isActive && (
              <PluginExecutionPanel plugin={plugin} />
            )}
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
