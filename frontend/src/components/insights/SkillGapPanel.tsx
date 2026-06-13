'use client';

import { Box, Card, CardContent, Chip, LinearProgress, Typography, Stack } from '@mui/material';
import { TrendingUp } from '@mui/icons-material';
import { SkillGapData } from '@/types/insights';

interface Props {
  data: SkillGapData | null;
  loading: boolean;
}

export function SkillGapPanel({ data, loading }: Props) {
  if (loading) return <LinearProgress />;
  if (!data) return null;

  const maxFrequency = data.missingSkills.length > 0
    ? Math.max(...data.missingSkills.map((s) => s.frequency))
    : 1;

  return (
    <Box>
      <Typography variant="subtitle2" gutterBottom>
        Target: {data.targetPosition}
      </Typography>

      {data.existingRelevantSkills.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Your relevant skills:
          </Typography>
          <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 0.5 }}>
            {data.existingRelevantSkills.map((skill) => (
              <Chip key={skill} label={skill} size="small" color="success" variant="outlined" />
            ))}
          </Stack>
        </Box>
      )}

      <Typography variant="body2" color="text.secondary" gutterBottom>
        Recommended skills to learn:
      </Typography>

      <Stack spacing={1}>
        {data.missingSkills.map((skill) => (
          <Card key={skill.name} variant="outlined">
            <CardContent sx={{ py: 1, '&:last-child': { pb: 1 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <TrendingUp fontSize="small" color="primary" />
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>{skill.name}</Typography>
                  {skill.category && (
                    <Chip label={skill.category} size="small" variant="outlined" />
                  )}
                </Box>
                <Typography variant="caption" color="text.secondary">
                  {skill.frequency} peers
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={(skill.frequency / maxFrequency) * 100}
                sx={{ mt: 0.5, height: 4, borderRadius: 2 }}
              />
            </CardContent>
          </Card>
        ))}
      </Stack>

      {data.missingSkills.length === 0 && (
        <Typography color="text.secondary" variant="body2">
          No skill gaps found for this position.
        </Typography>
      )}
    </Box>
  );
}
