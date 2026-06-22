'use client';

import { Box, Typography, TextField } from '@mui/material';
import { useResumeStore } from '@/store/useResumeStore';
import { useLocale } from '@/hooks/useLocale';
import { UI } from '@/lib/i18n/uiTranslations';
import { PRESET_THEMES, TemplateConfig } from '@/types/template';
import { Localizable } from '@/types/blocks';

export function ColorPicker() {
  const colors = useResumeStore((s) => s.templateConfig.colors);
  const setColor = useResumeStore((s) => s.setColor);
  const setColors = useResumeStore((s) => s.setColors);
  const { t } = useLocale();

  const colorFields: { key: keyof TemplateConfig['colors']; label: Localizable }[] = [
    { key: 'primary', label: UI.colorPrimary as Localizable },
    { key: 'secondary', label: UI.colorSecondary as Localizable },
    { key: 'text', label: UI.colorText as Localizable },
    { key: 'background', label: UI.colorBackground as Localizable },
  ];

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>{t(UI.designColors)}</Typography>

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
            <Typography variant="caption" sx={{ flex: 1 }}>{t(label)}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
