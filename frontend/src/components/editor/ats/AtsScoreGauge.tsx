'use client';

import { Box, CircularProgress, Typography } from '@mui/material';

interface AtsScoreGaugeProps {
  score: number | null;
  isLoading: boolean;
}

function getScoreColor(score: number): string {
  if (score >= 75) return '#4caf50';
  if (score >= 50) return '#ff9800';
  return '#f44336';
}

export function AtsScoreGauge({ score, isLoading }: AtsScoreGaugeProps) {
  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 2 }}>
        <CircularProgress size={80} />
        <Typography variant="caption" sx={{ mt: 1 }} color="text.secondary">
          正在分析...
        </Typography>
      </Box>
    );
  }

  if (score === null) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 2 }}>
        <Box
          sx={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            border: '4px solid',
            borderColor: 'divider',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Typography variant="h6" color="text.disabled">--</Typography>
        </Box>
        <Typography variant="caption" sx={{ mt: 1 }} color="text.secondary">
          点击分析获取评分
        </Typography>
      </Box>
    );
  }

  const color = getScoreColor(score);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 2 }}>
      <Box sx={{ position: 'relative', display: 'inline-flex' }}>
        <CircularProgress
          variant="determinate"
          value={100}
          size={80}
          sx={{ color: 'action.hover', position: 'absolute' }}
        />
        <CircularProgress
          variant="determinate"
          value={score}
          size={80}
          sx={{ color }}
        />
        <Box
          sx={{
            top: 0, left: 0, bottom: 0, right: 0,
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 700, color }}>{score}</Typography>
        </Box>
      </Box>
      <Typography variant="caption" sx={{ mt: 1 }} color="text.secondary">
        ATS 综合评分
      </Typography>
    </Box>
  );
}
