'use client';

import { Select, MenuItem, Box, Typography } from '@mui/material';
import { Language } from '@mui/icons-material';
import { useI18nStore } from '@/store/useI18nStore';
import { SUPPORTED_LOCALES } from '@/lib/i18n/resolveLocale';
import { useLocale } from '@/hooks/useLocale';
import { UI } from '@/lib/i18n/uiTranslations';

export function LocaleDropdown() {
  const uiLocale = useI18nStore((s) => s.uiLocale);
  const setUiLocale = useI18nStore((s) => s.setUiLocale);
  const { t } = useLocale();
  const current = SUPPORTED_LOCALES.find((l) => l.code === uiLocale);

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <Language sx={{ fontSize: 18, color: 'text.secondary' }} />
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
        <Typography variant="caption" sx={{ fontSize: '0.6rem', color: 'text.secondary', lineHeight: 1, textTransform: 'uppercase' }}>
          {t(UI.uiLanguage)}
        </Typography>
        <Select
          value={uiLocale}
          onChange={(e) => setUiLocale(e.target.value)}
          size="small"
          variant="standard"
          sx={{
            fontSize: '0.8rem',
            minWidth: 70,
            mt: -0.25,
            '&:before': { borderBottom: 'none' },
            '&:hover:not(.Mui-disabled):before': { borderBottom: 'none' },
            '&.Mui-focused:before': { borderBottom: 'none' },
          }}
        >
          {SUPPORTED_LOCALES.map((l) => (
            <MenuItem key={l.code} value={l.code} sx={{ fontSize: '0.85rem' }}>
              {l.label}
            </MenuItem>
          ))}
        </Select>
      </Box>
    </Box>
  );
}
