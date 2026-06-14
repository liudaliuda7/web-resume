'use client';

import { useState } from 'react';
import { Box, TextField, Switch, FormControlLabel, Select, MenuItem, Typography, Button } from '@mui/material';
import { usePluginStore } from '@/store/usePluginStore';
import { InstalledPlugin } from '@/types/plugin';

interface PluginSettingsFormProps {
  plugin: InstalledPlugin;
}

export default function PluginSettingsForm({ plugin }: PluginSettingsFormProps) {
  const { updatePluginSettings } = usePluginStore();
  const [settings, setSettings] = useState<Record<string, unknown>>(plugin.settings || {});
  const [saving, setSaving] = useState(false);

  const defs = plugin.manifest.settings || [];

  const handleSave = async () => {
    setSaving(true);
    try {
      await updatePluginSettings(plugin.id, settings);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600 }}>插件配置</Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {defs.map((def) => {
          const value = settings[def.key] ?? def.default ?? '';

          if (def.type === 'boolean') {
            return (
              <FormControlLabel
                key={def.key}
                control={
                  <Switch
                    checked={Boolean(value)}
                    onChange={(e) => setSettings({ ...settings, [def.key]: e.target.checked })}
                    size="small"
                  />
                }
                label={def.label}
              />
            );
          }

          if (def.type === 'select' && def.options) {
            return (
              <Box key={def.key}>
                <Typography variant="caption" color="text.secondary">{def.label}</Typography>
                <Select
                  size="small"
                  fullWidth
                  value={value as string}
                  onChange={(e) => setSettings({ ...settings, [def.key]: e.target.value })}
                >
                  {def.options.map((opt) => (
                    <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                  ))}
                </Select>
              </Box>
            );
          }

          return (
            <TextField
              key={def.key}
              label={def.label}
              size="small"
              fullWidth
              value={value as string}
              onChange={(e) => setSettings({ ...settings, [def.key]: e.target.value })}
            />
          );
        })}
      </Box>
      <Button variant="outlined" size="small" onClick={handleSave} disabled={saving} sx={{ mt: 2 }}>
        {saving ? '保存中...' : '保存配置'}
      </Button>
    </Box>
  );
}
