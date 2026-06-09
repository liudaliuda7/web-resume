'use client';

import { Box, Typography, TextField } from '@mui/material';
import { useResumeStore } from '@/store/useResumeStore';
import { PRESET_THEMES, TemplateConfig } from '@/types/template';

export function ColorPicker() {
  const colors = useResumeStore((s) => s.templateConfig.colors);
  const setColor = useResumeStore((s) => s.setColor);
  const setColors = useResumeStore((s) => s.setColors);

  const colorFields: { key: keyof TemplateConfig['colors']; label: string }[] = [
    { key: 'primary', label: 'Primary' },
    { key: 'secondary', label: 'Secondary' },
    { key: 'text', label: 'Text' },
    { key: 'background', label: 'Background' },
  ];

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>Colors</Typography>

      {/* Preset themes */}
      <Box sx={{ display: 'flex', gap: 0.5, mb: 1.5, flexWrap: 'wrap' }}>
        {PRESET_THEMES.map((theme) => (
          <Box
            key={theme.name}
            onClick={() => setColors(theme.colors)}
            title={theme.name}
            sx={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              backgroundColor: theme.colors.primary,
              cursor: 'pointer',
              border: '2px solid',
              borderColor: colors.primary === theme.colors.primary ? 'grey.800' : 'grey.300',
              transition: 'border-color 0.2s',
              '&:hover': { borderColor: 'grey.600' },
            }}
          />
        ))}
      </Box>

      {/* Individual color inputs */}
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
        {colorFields.map(({ key, label }) => (
          <Box key={key} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <input
              type="color"
              value={colors[key]}
              onChange={(e) => setColor(key, e.target.value)}
              style={{ width: 28, height: 28, border: 'none', cursor: 'pointer', borderRadius: 4, padding: 0 }}
            />
            <Typography variant="caption" sx={{ flex: 1 }}>{label}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
