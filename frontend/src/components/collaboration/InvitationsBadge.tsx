'use client';

import React, { useState, useEffect } from 'react';
import { Badge, IconButton, Menu, MenuItem, Typography, Box, Button, Divider } from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import api from '@/lib/api';
import { CollaboratorInfo } from '@/types/collaboration';

export default function InvitationsBadge() {
  const [invitations, setInvitations] = useState<CollaboratorInfo[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  useEffect(() => {
    fetchInvitations();
    const interval = setInterval(fetchInvitations, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchInvitations = async () => {
    try {
      const res = await api.get('/invitations');
      setInvitations(res.data);
    } catch {
      // silently fail
    }
  };

  const handleAccept = async (id: number) => {
    try {
      await api.post(`/invitations/${id}/accept`);
      fetchInvitations();
    } catch {
      // handle error
    }
  };

  const handleDecline = async (id: number) => {
    try {
      await api.post(`/invitations/${id}/decline`);
      fetchInvitations();
    } catch {
      // handle error
    }
  };

  return (
    <>
      <IconButton
        size="small"
        onClick={(e) => setAnchorEl(e.currentTarget)}
        sx={{ ml: 1 }}
      >
        <Badge badgeContent={invitations.length} color="error" max={9}>
          <NotificationsIcon fontSize="small" />
        </Badge>
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        slotProps={{ paper: { sx: { minWidth: 300, maxWidth: 400 } } }}
      >
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="subtitle2">Invitations</Typography>
        </Box>
        <Divider />
        {invitations.length === 0 ? (
          <MenuItem disabled>
            <Typography variant="body2" color="text.secondary">No pending invitations</Typography>
          </MenuItem>
        ) : (
          invitations.map((inv) => (
            <Box key={inv.id} sx={{ px: 2, py: 1 }}>
              <Typography variant="body2">
                Resume collaboration ({inv.role})
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Invited {new Date(inv.invitedAt).toLocaleDateString()}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                <Button size="small" variant="contained" onClick={() => handleAccept(inv.id)}>
                  Accept
                </Button>
                <Button size="small" variant="outlined" onClick={() => handleDecline(inv.id)}>
                  Decline
                </Button>
              </Box>
            </Box>
          ))
        )}
      </Menu>
    </>
  );
}
