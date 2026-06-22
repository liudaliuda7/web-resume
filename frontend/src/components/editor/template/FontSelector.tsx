'use client';

import { Box, Typography, Select, MenuItem, FormControl } from '@mui/material';
import { useResumeStore } from '@/store/useResumeStore';
import { useLocale } from '@/hooks/useLocale';
import { UI } from '@/lib/i18n/uiTranslations';
import { FontFamily } from '@/types/template';

const fontOptions: { family: FontFamily; category: string }[] = [
  { family: 'Times New Roman', category: 'Serif' },
  { family: 'Georgia', category: 'Serif' },
  { family: 'Merriweather', category: 'Serif' },
  { family: 'Inter', category: 'Sans-serif' },
  { family: 'Roboto', category: 'Sans-serif' },
  { family: 'Lato', category: 'Sans-serif' },
  { family: 'Source Sans Pro', category: 'Sans-serif' },
];

export function FontSelector() {
  const font = useResumeStore((s) => s.templateConfig.font);
  const setFontFamily = useResumeStore((s) => s.setFontFamily);
  const setFontSize = useResumeStore((s) => s.setFontSize);
  const { t } = useLocale();

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>{t(UI.designTypography)}</Typography>

      <FormControl fullWidth size="small" sx={{ mb: 1 }}>
        <Select
          value={font.family}
          onChange={(e) => setFontFamily(e.target.value as FontFamily)}
          sx={{ fontSize: '0.85rem' }}
        >
          {fontOptions.map(({ family, category }) => (
            <MenuItem key={family} value={family} sx={{ fontFamily: `"${family}", sans-serif` }}>
              {family} <Typography component="span" variant="caption" sx={{ ml: 1, color: 'text.secondary' }}>({category})</Typography>
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <Box sx={{ display: 'flex', gap: 1 }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>{t(UI.fontHeading)}</Typography>
          <Select
            fullWidth
            size="small"
            value={font.headingSize}
            onChange={(e) => setFontSize('headingSize', Number(e.target.value))}
            sx={{ fontSize: '0.8rem' }}
          >
            {[18, 20, 22, 24, 26].map((size) => (
              <MenuItem key={size} value={size}>{size}pt</MenuItem>
            ))}
          </Select>
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>{t(UI.fontBody)}</Typography>
          <Select
            fullWidth
            size="small"
            value={font.bodySize}
            onChange={(e) => setFontSize('bodySize', Number(e.target.value))}
            sx={{ fontSize: '0.8rem' }}
          >
            {[9, 10, 10.5, 11, 11.5, 12].map((size) => (
              <MenuItem key={size} value={size}>{size}pt</MenuItem>
            ))}
          </Select>
        </Box>
      </Box>
    </Box>
  );
}
