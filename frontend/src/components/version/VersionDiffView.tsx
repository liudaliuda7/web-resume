'use client';

import React from 'react';
import { Box, Typography, Chip } from '@mui/material';

interface DiffEntry {
  path: string;
  type: 'ADDED' | 'REMOVED' | 'MODIFIED';
  oldValue: string | null;
  newValue: string | null;
}

interface DiffResult {
  fromVersion: number;
  toVersion: number;
  changes: DiffEntry[];
}

interface VersionDiffViewProps {
  diff: DiffResult;
}

export default function VersionDiffView({ diff }: VersionDiffViewProps) {
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'ADDED': return 'success';
      case 'REMOVED': return 'error';
      case 'MODIFIED': return 'warning';
      default: return 'default';
    }
  };

  const getTypeBgColor = (type: string) => {
    switch (type) {
      case 'ADDED': return '#f0fdf4';
      case 'REMOVED': return '#fef2f2';
      case 'MODIFIED': return '#fffbeb';
      default: return 'transparent';
    }
  };

  const formatPath = (path: string) => {
    return path
      .replace(/\[([^\]]+)\]/g, ' → $1')
      .replace(/\./g, ' → ');
  };

  const truncateValue = (value: string | null, maxLen = 80) => {
    if (!value) return '—';
    try {
      const parsed = JSON.parse(value);
      const str = typeof parsed === 'string' ? parsed : JSON.stringify(parsed, null, 2);
      return str.length > maxLen ? str.substring(0, maxLen) + '...' : str;
    } catch {
      return value.length > maxLen ? value.substring(0, maxLen) + '...' : value;
    }
  };

  if (diff.changes.length === 0) {
    return (
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">No changes between these versions</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ maxHeight: 300, overflow: 'auto', p: 1 }}>
      <Typography variant="caption" sx={{ px: 1, color: 'text.secondary' }}>
        {diff.changes.length} change{diff.changes.length !== 1 ? 's' : ''} between v{diff.fromVersion} and v{diff.toVersion}
      </Typography>
      {diff.changes.map((change, idx) => (
        <Box
          key={idx}
          sx={{
            p: 1,
            mb: 0.5,
            borderRadius: 1,
            bgcolor: getTypeBgColor(change.type),
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <Chip
              label={change.type}
              size="small"
              color={getTypeColor(change.type) as any}
              sx={{ height: 18, fontSize: '0.6rem' }}
            />
            <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 500 }}>
              {formatPath(change.path)}
            </Typography>
          </Box>
          {change.type === 'MODIFIED' && (
            <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
              <Box sx={{ flex: 1 }}>
                <Typography variant="caption" color="error.main" sx={{ fontFamily: 'monospace', fontSize: '0.65rem', wordBreak: 'break-all' }}>
                  - {truncateValue(change.oldValue)}
                </Typography>
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography variant="caption" color="success.main" sx={{ fontFamily: 'monospace', fontSize: '0.65rem', wordBreak: 'break-all' }}>
                  + {truncateValue(change.newValue)}
                </Typography>
              </Box>
            </Box>
          )}
          {change.type === 'ADDED' && (
            <Typography variant="caption" color="success.main" sx={{ fontFamily: 'monospace', fontSize: '0.65rem', wordBreak: 'break-all' }}>
              + {truncateValue(change.newValue)}
            </Typography>
          )}
          {change.type === 'REMOVED' && (
            <Typography variant="caption" color="error.main" sx={{ fontFamily: 'monospace', fontSize: '0.65rem', wordBreak: 'break-all' }}>
              - {truncateValue(change.oldValue)}
            </Typography>
          )}
        </Box>
      ))}
    </Box>
  );
}
