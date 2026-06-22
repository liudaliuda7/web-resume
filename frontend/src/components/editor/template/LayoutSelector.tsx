'use client';

import { Box, Typography } from '@mui/material';
import { useResumeStore } from '@/store/useResumeStore';
import { useLocale } from '@/hooks/useLocale';
import { UI } from '@/lib/i18n/uiTranslations';
import { LayoutType } from '@/types/template';

const layouts: { type: LayoutType; label: typeof UI.designLayout; desc: typeof UI.designLayout }[] = [
  { type: 'classic', label: UI.layoutClassic, desc: UI.layoutClassicDesc },
  { type: 'modern', label: UI.layoutModern, desc: UI.layoutModernDesc },
  { type: 'sidebar', label: UI.layoutSidebar, desc: UI.layoutSidebarDesc },
];

export function LayoutSelector() {
  const currentLayout = useResumeStore((s) => s.templateConfig.layout);
  const setLayout = useResumeStore((s) => s.setLayout);
  const { t } = useLocale();

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>{t(UI.designLayout)}</Typography>
      <Box sx={{ display: 'flex', gap: 1 }}>
        {layouts.map(({ type, label, desc }) => (
          <Box
            key={type}
            onClick={() => setLayout(type)}
            sx={{
              flex: 1,
              border: '2px solid',
              borderColor: currentLayout === type ? 'primary.main' : 'grey.300',
              borderRadius: 1,
              p: 1,
              cursor: 'pointer',
              textAlign: 'center',
              transition: 'border-color 0.2s',
              backgroundColor: currentLayout === type ? 'primary.50' : 'transparent',
              '&:hover': { borderColor: 'primary.light' },
            }}
          >
            <Box sx={{ mb: 0.5, height: 48, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              {type === 'classic' && (
                <Box sx={{ width: '80%', height: '100%', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <Box sx={{ height: 8, bgcolor: 'grey.400', borderRadius: 0.5, mx: 'auto', width: '60%' }} />
                  <Box sx={{ height: 4, bgcolor: 'grey.300', borderRadius: 0.5, mx: 'auto', width: '40%' }} />
                  <Box sx={{ flex: 1, bgcolor: 'grey.200', borderRadius: 0.5, mt: 0.5 }} />
                </Box>
              )}
              {type === 'modern' && (
                <Box sx={{ width: '80%', height: '100%', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <Box sx={{ height: 14, bgcolor: 'primary.main', borderRadius: 0.5, opacity: 0.7 }} />
                  <Box sx={{ flex: 1, bgcolor: 'grey.200', borderRadius: 0.5, mt: 0.5 }} />
                </Box>
              )}
              {type === 'sidebar' && (
                <Box sx={{ width: '80%', height: '100%', display: 'flex', gap: '2px' }}>
                  <Box sx={{ width: '30%', bgcolor: 'primary.main', borderRadius: 0.5, opacity: 0.3 }} />
                  <Box sx={{ flex: 1, bgcolor: 'grey.200', borderRadius: 0.5 }} />
                </Box>
              )}
            </Box>
            <Typography variant="caption" sx={{ fontWeight: 600, display: 'block' }}>{t(label)}</Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '10px' }}>{t(desc)}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
