'use client';

import React from 'react';
import { Box, Avatar, Tooltip, Badge, Typography } from '@mui/material';
import { useCollaborationStore } from '@/store/useCollaborationStore';

export default function CollaboratorAvatars() {
  const collaborators = useCollaborationStore((s) => s.collaborators);
  const isConnected = useCollaborationStore((s) => s.isConnected);

  if (!isConnected || collaborators.length === 0) return null;

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, ml: 2 }}>
      {collaborators.slice(0, 5).map((user) => (
        <Tooltip
          key={user.userId}
          title={`${user.userName} (${user.role})`}
        >
          <Badge
            overlap="circular"
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            variant="dot"
            sx={{
              '& .MuiBadge-badge': {
                backgroundColor: '#44b700',
                color: '#44b700',
                boxShadow: '0 0 0 2px white',
                width: 8,
                height: 8,
                borderRadius: '50%',
              },
            }}
          >
            <Avatar
              sx={{
                width: 28,
                height: 28,
                fontSize: '0.75rem',
                bgcolor: user.color,
                border: '2px solid white',
                boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
              }}
            >
              {user.userName?.charAt(0).toUpperCase() || '?'}
            </Avatar>
          </Badge>
        </Tooltip>
      ))}
      {collaborators.length > 5 && (
        <Typography variant="caption" sx={{ ml: 0.5, color: 'text.secondary' }}>
          +{collaborators.length - 5}
        </Typography>
      )}
    </Box>
  );
}
