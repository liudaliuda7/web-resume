'use client';

import { Box, Button, Card, CardContent, Chip, Typography } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { AtsSuggestion } from '@/types/ats';

interface AtsSuggestionCardProps {
  suggestion: AtsSuggestion;
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
}

export function AtsSuggestionCard({ suggestion, onAccept, onReject }: AtsSuggestionCardProps) {
  const { id, targetType, originalText, suggestedText, reason, status } = suggestion;
  const isResolved = status !== 'pending';

  return (
    <Card
      variant="outlined"
      sx={{
        mb: 1,
        opacity: isResolved ? 0.6 : 1,
        borderColor: status === 'accepted' ? 'success.main' : status === 'rejected' ? 'error.main' : 'divider',
      }}
    >
      <CardContent sx={{ py: 1, px: 1.5, '&:last-child': { pb: 1 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
          <Chip
            label={targetType === 'WORK_EXPERIENCE' ? '工作经历' : '技能'}
            size="small"
            variant="outlined"
            sx={{ fontSize: '0.65rem', height: 18 }}
          />
          {status === 'accepted' && <Chip label="已采纳" size="small" color="success" sx={{ fontSize: '0.65rem', height: 18 }} />}
          {status === 'rejected' && <Chip label="已拒绝" size="small" color="error" sx={{ fontSize: '0.65rem', height: 18 }} />}
        </Box>

        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
          {reason}
        </Typography>

        <Box sx={{ bgcolor: 'error.50', borderRadius: 0.5, px: 1, py: 0.5, mb: 0.5, borderLeft: '3px solid', borderColor: 'error.main' }}>
          <Typography variant="caption" sx={{ textDecoration: 'line-through', color: 'error.dark', wordBreak: 'break-word' }}>
            {originalText}
          </Typography>
        </Box>

        <Box sx={{ bgcolor: 'success.50', borderRadius: 0.5, px: 1, py: 0.5, mb: 0.5, borderLeft: '3px solid', borderColor: 'success.main' }}>
          <Typography variant="caption" sx={{ color: 'success.dark', wordBreak: 'break-word' }}>
            {suggestedText}
          </Typography>
        </Box>

        {!isResolved && (
          <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
            <Button
              size="small"
              variant="contained"
              color="success"
              startIcon={<CheckIcon sx={{ fontSize: 14 }} />}
              onClick={() => onAccept(id)}
              sx={{ fontSize: '0.7rem', py: 0.25, px: 1, minWidth: 0 }}
            >
              采纳
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="error"
              startIcon={<CloseIcon sx={{ fontSize: 14 }} />}
              onClick={() => onReject(id)}
              sx={{ fontSize: '0.7rem', py: 0.25, px: 1, minWidth: 0 }}
            >
              拒绝
            </Button>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
