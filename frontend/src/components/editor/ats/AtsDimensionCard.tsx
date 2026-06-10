'use client';

import { Accordion, AccordionSummary, AccordionDetails, Box, LinearProgress, Typography, Chip } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { AtsDimensionScore } from '@/types/ats';

const DIMENSION_LABELS: Record<string, string> = {
  KEYWORDS: '关键词匹配',
  ACHIEVEMENTS: '量化成就',
  FORMAT: '格式规范',
  REDUNDANCY: '冗余检测',
};

function getScoreColor(score: number): 'success' | 'warning' | 'error' {
  if (score >= 75) return 'success';
  if (score >= 50) return 'warning';
  return 'error';
}

interface AtsDimensionCardProps {
  dimensionScore: AtsDimensionScore;
}

export function AtsDimensionCard({ dimensionScore }: AtsDimensionCardProps) {
  const { dimension, score, summary, findings } = dimensionScore;
  const color = getScoreColor(score);
  const label = DIMENSION_LABELS[dimension] || dimension;

  return (
    <Accordion disableGutters sx={{ '&:before': { display: 'none' }, boxShadow: 'none', border: '1px solid', borderColor: 'divider', mb: 0.5 }}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ minHeight: 40, '& .MuiAccordionSummary-content': { my: 0.5, alignItems: 'center', gap: 1 } }}>
        <Typography variant="body2" sx={{ fontWeight: 500, minWidth: 80 }}>{label}</Typography>
        <Box sx={{ flex: 1, mx: 1 }}>
          <LinearProgress variant="determinate" value={score} color={color} sx={{ height: 6, borderRadius: 3 }} />
        </Box>
        <Chip label={score} size="small" color={color} sx={{ fontWeight: 600, minWidth: 36 }} />
      </AccordionSummary>
      <AccordionDetails sx={{ pt: 0, pb: 1 }}>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
          {summary}
        </Typography>
        {findings.length > 0 && (
          <Box component="ul" sx={{ m: 0, pl: 2 }}>
            {findings.map((finding, i) => (
              <Typography component="li" variant="caption" key={i} sx={{ mb: 0.25 }}>
                {finding}
              </Typography>
            ))}
          </Box>
        )}
      </AccordionDetails>
    </Accordion>
  );
}
