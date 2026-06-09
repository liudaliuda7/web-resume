'use client';

import React, { useEffect, useState } from 'react';
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Button,
  Divider,
  CircularProgress,
  Chip,
  Alert,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import RestoreIcon from '@mui/icons-material/Restore';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import { useVersionStore } from '@/store/useVersionStore';
import { useResumeStore } from '@/store/useResumeStore';
import VersionDiffView from './VersionDiffView';

interface VersionHistoryDrawerProps {
  open: boolean;
  onClose: () => void;
  resumeId: number;
}

export default function VersionHistoryDrawer({ open, onClose, resumeId }: VersionHistoryDrawerProps) {
  const { versions, isLoading, fetchVersions, rollback, selectedVersions, selectVersion, fetchDiff, diffResult, isDiffLoading, clearDiff } = useVersionStore();
  const { setResumeData } = useResumeStore();
  const [rollbackError, setRollbackError] = useState('');

  useEffect(() => {
    if (open && resumeId) {
      fetchVersions(resumeId);
      clearDiff();
    }
  }, [open, resumeId]);

  const handleRollback = async (versionNumber: number) => {
    setRollbackError('');
    try {
      await rollback(resumeId, versionNumber);
    } catch {
      setRollbackError('Failed to rollback');
    }
  };

  const handleCompare = () => {
    const [from, to] = selectedVersions;
    if (from !== null && to !== null) {
      fetchDiff(resumeId, from, to);
    }
  };

  const canCompare = selectedVersions[0] !== null && selectedVersions[1] !== null && selectedVersions[0] !== selectedVersions[1];

  return (
    <Drawer anchor="right" open={open} onClose={onClose} slotProps={{ paper: { sx: { width: 480 } } }}>
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h6">Version History</Typography>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </Box>
      <Divider />

      {rollbackError && <Alert severity="error" sx={{ mx: 2, mt: 1 }}>{rollbackError}</Alert>}

      {canCompare && (
        <Box sx={{ px: 2, py: 1 }}>
          <Button
            size="small"
            variant="outlined"
            startIcon={<CompareArrowsIcon />}
            onClick={handleCompare}
            disabled={isDiffLoading}
          >
            Compare v{selectedVersions[0]} ↔ v{selectedVersions[1]}
          </Button>
        </Box>
      )}

      {diffResult && (
        <>
          <Divider />
          <VersionDiffView diff={diffResult} />
          <Divider />
        </>
      )}

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress size={32} />
        </Box>
      ) : versions.length === 0 ? (
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            No versions yet. Save to create the first version.
          </Typography>
        </Box>
      ) : (
        <List sx={{ overflow: 'auto', flex: 1 }}>
          {versions.map((version, idx) => {
            const isSelectedFrom = selectedVersions[0] === version.versionNumber;
            const isSelectedTo = selectedVersions[1] === version.versionNumber;

            return (
              <ListItem
                key={version.id}
                sx={{
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  borderLeft: idx === 0 ? '3px solid' : '1px solid',
                  borderLeftColor: idx === 0 ? 'primary.main' : 'divider',
                  ml: 2,
                  pl: 2,
                  '&:hover': { bgcolor: 'action.hover' },
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                  <Chip
                    label={`v${version.versionNumber}`}
                    size="small"
                    color={idx === 0 ? 'primary' : 'default'}
                    variant={idx === 0 ? 'filled' : 'outlined'}
                  />
                  <ListItemText
                    primary={version.message || `Version ${version.versionNumber}`}
                    secondary={`${version.savedByName} · ${new Date(version.createdAt).toLocaleString()}`}
                    slotProps={{
                      primary: { variant: 'body2', sx: { fontWeight: 500 } },
                      secondary: { variant: 'caption' },
                    }}
                  />
                </Box>
                <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5 }}>
                  <Button
                    size="small"
                    variant={isSelectedFrom ? 'contained' : 'text'}
                    onClick={() => selectVersion(0, isSelectedFrom ? null : version.versionNumber)}
                    sx={{ minWidth: 0, px: 1, fontSize: '0.7rem' }}
                  >
                    From
                  </Button>
                  <Button
                    size="small"
                    variant={isSelectedTo ? 'contained' : 'text'}
                    onClick={() => selectVersion(1, isSelectedTo ? null : version.versionNumber)}
                    sx={{ minWidth: 0, px: 1, fontSize: '0.7rem' }}
                  >
                    To
                  </Button>
                  <Button
                    size="small"
                    startIcon={<RestoreIcon />}
                    onClick={() => handleRollback(version.versionNumber)}
                    sx={{ minWidth: 0, px: 1, fontSize: '0.7rem' }}
                  >
                    Restore
                  </Button>
                </Box>
              </ListItem>
            );
          })}
        </List>
      )}
    </Drawer>
  );
}
