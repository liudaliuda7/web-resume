'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Box,
  Typography,
  Alert,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import LockIcon from '@mui/icons-material/Lock';
import api from '@/lib/api';
import { CollaboratorInfo } from '@/types/collaboration';
import { keyManager } from '@/lib/crypto/keyManager';

interface ShareDialogProps {
  open: boolean;
  onClose: () => void;
  resumeId: number;
}

export default function ShareDialog({ open, onClose, resumeId }: ShareDialogProps) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'EDITOR' | 'VIEWER'>('EDITOR');
  const [collaborators, setCollaborators] = useState<CollaboratorInfo[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const isEncrypted = keyManager.isEncryptionEnabled();

  useEffect(() => {
    if (open && resumeId && !isEncrypted) {
      fetchCollaborators();
    }
  }, [open, resumeId, isEncrypted]);

  const fetchCollaborators = async () => {
    try {
      const res = await api.get(`/resumes/${resumeId}/collaborators`);
      setCollaborators(res.data);
    } catch {
      setError('Failed to load collaborators');
    }
  };

  const handleInvite = async () => {
    if (!email.trim()) return;
    setError('');
    setLoading(true);
    try {
      await api.post(`/resumes/${resumeId}/collaborators`, { email, role });
      setEmail('');
      fetchCollaborators();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to invite collaborator');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (userId: number) => {
    try {
      await api.delete(`/resumes/${resumeId}/collaborators/${userId}`);
      fetchCollaborators();
    } catch {
      setError('Failed to remove collaborator');
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'EDITOR': return 'primary';
      case 'VIEWER': return 'default';
      default: return 'default';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACCEPTED': return 'success';
      case 'PENDING': return 'warning';
      case 'DECLINED': return 'error';
      default: return 'default';
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Share Resume</DialogTitle>
      <DialogContent>
        {isEncrypted ? (
          <Alert severity="info" icon={<LockIcon />} sx={{ mt: 1 }}>
            协作功能在加密简历上不可用。零知识加密确保只有您能读取简历内容，因此无法与他人共享编辑权限。
          </Alert>
        ) : (
        <>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Box sx={{ display: 'flex', gap: 1, mb: 3, mt: 1 }}>
          <TextField
            size="small"
            label="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleInvite()}
            sx={{ flex: 1 }}
          />
          <FormControl size="small" sx={{ minWidth: 100 }}>
            <InputLabel>Role</InputLabel>
            <Select value={role} onChange={(e) => setRole(e.target.value as 'EDITOR' | 'VIEWER')} label="Role">
              <MenuItem value="EDITOR">Editor</MenuItem>
              <MenuItem value="VIEWER">Viewer</MenuItem>
            </Select>
          </FormControl>
          <Button
            variant="contained"
            startIcon={<PersonAddIcon />}
            onClick={handleInvite}
            disabled={loading || !email.trim()}
            size="small"
          >
            Invite
          </Button>
        </Box>

        <Typography variant="subtitle2" sx={{ mb: 1 }}>Collaborators</Typography>
        {collaborators.length === 0 ? (
          <Typography variant="body2" color="text.secondary">No collaborators yet</Typography>
        ) : (
          <List dense>
            {collaborators.map((collab) => (
              <ListItem key={collab.id} sx={{ px: 0 }}>
                <ListItemText
                  primary={collab.name}
                  secondary={collab.email}
                />
                <Box sx={{ display: 'flex', gap: 0.5, mr: 1 }}>
                  <Chip label={collab.role} size="small" color={getRoleColor(collab.role) as any} variant="outlined" />
                  <Chip label={collab.status} size="small" color={getStatusColor(collab.status) as any} variant="outlined" />
                </Box>
                <ListItemSecondaryAction>
                  <IconButton edge="end" size="small" onClick={() => handleRemove(collab.userId)}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </List>
        )}
        </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
