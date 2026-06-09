'use client';

import React from 'react';
import { Box, Typography } from '@mui/material';
import { useCollaborationStore } from '@/store/useCollaborationStore';

interface CursorIndicatorProps {
  section: string;
  itemId?: string;
  field?: string;
}

export default function CursorIndicator({ section, itemId, field }: CursorIndicatorProps) {
  const cursors = useCollaborationStore((s) => s.cursors);

  const matchingCursors = Array.from(cursors.values()).filter((cursor) => {
    if (cursor.section !== section) return false;
    if (itemId && cursor.itemId !== itemId) return false;
    if (field && cursor.field !== field) return false;
    return true;
  });

  if (matchingCursors.length === 0) return null;

  return (
    <Box sx={{ display: 'flex', gap: 0.5, position: 'absolute', top: -20, right: 0 }}>
      {matchingCursors.map((cursor) => (
        <Typography
          key={cursor.userId}
          variant="caption"
          sx={{
            bgcolor: cursor.color || '#3B82F6',
            color: 'white',
            px: 0.75,
            py: 0.25,
            borderRadius: '4px',
            fontSize: '0.65rem',
            fontWeight: 500,
            lineHeight: 1.2,
            whiteSpace: 'nowrap',
          }}
        >
          {cursor.userName}
        </Typography>
      ))}
    </Box>
  );
}
