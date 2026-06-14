'use client';

import { Box } from '@mui/material';

export default function PluginsLayout({ children }: { children: React.ReactNode }) {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'grey.50' }}>
      {children}
    </Box>
  );
}
