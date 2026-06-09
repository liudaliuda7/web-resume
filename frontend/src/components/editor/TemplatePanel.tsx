'use client';

import { Box } from '@mui/material';
import { LayoutSelector } from './template/LayoutSelector';
import { ColorPicker } from './template/ColorPicker';
import { FontSelector } from './template/FontSelector';
import { SectionOrderPanel } from './template/SectionOrderPanel';

export function TemplatePanel() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, p: 1 }}>
      <LayoutSelector />
      <ColorPicker />
      <FontSelector />
      <SectionOrderPanel />
    </Box>
  );
}
