'use client';

import { Box, Card, CardContent, Typography, LinearProgress } from '@mui/material';
import { PeerComparisonData } from '@/types/insights';

interface Props {
  data: PeerComparisonData | null;
  loading: boolean;
}

function MetricBar({ label, userValue, percentile, median }: { label: string; userValue: number; percentile: number; median: number }) {
  return (
    <Box sx={{ mb: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
        <Typography variant="body2" sx={{ fontWeight: 500 }}>{label}</Typography>
        <Typography variant="caption" color="text.secondary">
          You: {userValue} | Median: {median} | Top {100 - percentile}%
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={percentile}
        sx={{
          height: 8,
          borderRadius: 4,
          backgroundColor: 'action.hover',
          '& .MuiLinearProgress-bar': {
            borderRadius: 4,
            backgroundColor: percentile > 70 ? 'success.main' : percentile > 40 ? 'warning.main' : 'error.main',
          },
        }}
      />
    </Box>
  );
}

export function PeerComparisonPanel({ data, loading }: Props) {
  if (loading) return <LinearProgress />;
  if (!data || data.peerGroup.sampleSize === 0) {
    return (
      <Typography color="text.secondary" variant="body2">
        Not enough peers for comparison yet.
      </Typography>
    );
  }

  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="subtitle2" gutterBottom>
          Compared to {data.peerGroup.sampleSize} peers
          {data.peerGroup.industry && ` in ${data.peerGroup.industry}`}
        </Typography>

        <Box sx={{ mt: 2 }}>
          <MetricBar
            label="Skill Count"
            userValue={data.metrics.skillCount.userValue}
            percentile={data.metrics.skillCount.percentile}
            median={data.metrics.skillCount.median}
          />
          <MetricBar
            label="Skill Breadth"
            userValue={data.metrics.skillBreadth.userValue}
            percentile={data.metrics.skillBreadth.percentile}
            median={data.metrics.skillBreadth.median}
          />
          <MetricBar
            label="Certifications"
            userValue={data.metrics.certificationCount.userValue}
            percentile={data.metrics.certificationCount.percentile}
            median={data.metrics.certificationCount.median}
          />
        </Box>
      </CardContent>
    </Card>
  );
}
