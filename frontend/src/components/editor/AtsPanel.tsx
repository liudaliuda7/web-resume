'use client';

import { Box, Button, TextField, Typography, Alert, Divider, Skeleton } from '@mui/material';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import { useAtsStore } from '@/store/useAtsStore';
import { useAtsAnalysis } from '@/hooks/useAtsAnalysis';
import { useResumeStore } from '@/store/useResumeStore';
import { AtsScoreGauge } from './ats/AtsScoreGauge';
import { AtsDimensionCard } from './ats/AtsDimensionCard';
import { AtsSuggestionCard } from './ats/AtsSuggestionCard';

function tryParseArray(text: string): string[] {
  const trimmed = text.trim();
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map(String).filter(Boolean);
      }
    } catch {}
  }
  return [text];
}

export function AtsPanel() {
  const { analyze, isAnalyzing } = useAtsAnalysis();
  const jobDescription = useAtsStore((s) => s.jobDescription);
  const setJobDescription = useAtsStore((s) => s.setJobDescription);
  const overallScore = useAtsStore((s) => s.overallScore);
  const dimensions = useAtsStore((s) => s.dimensions);
  const suggestions = useAtsStore((s) => s.suggestions);
  const error = useAtsStore((s) => s.error);
  const acceptSuggestion = useAtsStore((s) => s.acceptSuggestion);
  const rejectSuggestion = useAtsStore((s) => s.rejectSuggestion);

  const updateWorkExperience = useResumeStore((s) => s.updateWorkExperience);
  const removeSkillItem = useResumeStore((s) => s.removeSkillItem);
  const addSkillItem = useResumeStore((s) => s.addSkillItem);

  const handleAccept = (id: string) => {
    const suggestion = suggestions.find((s) => s.id === id);
    if (!suggestion) return;

    if (suggestion.targetType === 'WORK_EXPERIENCE') {
      updateWorkExperience(
        suggestion.targetId,
        suggestion.field as any,
        suggestion.suggestedText
      );
    } else if (suggestion.targetType === 'SKILL') {
      if (suggestion.originalText) {
        const origItems = tryParseArray(suggestion.originalText);
        for (const item of origItems) {
          removeSkillItem(suggestion.targetId, item);
        }
      }
      if (suggestion.suggestedText) {
        const newItems = tryParseArray(suggestion.suggestedText);
        for (const item of newItems) {
          addSkillItem(suggestion.targetId, item);
        }
      }
    }

    acceptSuggestion(id);
  };

  const handleReject = (id: string) => {
    rejectSuggestion(id);
  };

  return (
    <Box sx={{ px: 1, py: 1 }}>
      <Box sx={{ mb: 2 }}>
        <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.5 }}>
          目标职位描述（可选）
        </Typography>
        <TextField
          multiline
          rows={3}
          fullWidth
          size="small"
          placeholder="粘贴目标职位的JD，可获得针对性优化建议..."
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          sx={{ '& .MuiInputBase-input': { fontSize: '0.8rem' } }}
        />
      </Box>

      <Button
        fullWidth
        variant="contained"
        startIcon={<AutoFixHighIcon />}
        onClick={analyze}
        disabled={isAnalyzing}
        sx={{ mb: 2, textTransform: 'none' }}
      >
        {isAnalyzing ? '分析中...' : 'ATS 评分分析'}
      </Button>

      {error && (
        <Alert severity="error" sx={{ mb: 2, fontSize: '0.75rem' }}>
          {error}
        </Alert>
      )}

      <AtsScoreGauge score={overallScore} isLoading={isAnalyzing && dimensions.length === 0} />

      {dimensions.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.5 }}>
            各维度评分
          </Typography>
          {dimensions.map((d) => (
            <AtsDimensionCard key={d.dimension} dimensionScore={d} />
          ))}
          {isAnalyzing && dimensions.length < 4 && (
            <Skeleton variant="rectangular" height={40} sx={{ borderRadius: 1, mt: 0.5 }} />
          )}
        </Box>
      )}

      {suggestions.length > 0 && (
        <Box>
          <Divider sx={{ mb: 1 }} />
          <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.5 }}>
            优化建议
          </Typography>
          {suggestions.map((s) => (
            <AtsSuggestionCard
              key={s.id}
              suggestion={s}
              onAccept={handleAccept}
              onReject={handleReject}
            />
          ))}
        </Box>
      )}

      {isAnalyzing && dimensions.length >= 4 && suggestions.length === 0 && (
        <Box>
          <Divider sx={{ mb: 1 }} />
          <Typography variant="caption" color="text.secondary">
            正在生成优化建议...
          </Typography>
          <Skeleton variant="rectangular" height={80} sx={{ borderRadius: 1, mt: 0.5 }} />
        </Box>
      )}
    </Box>
  );
}
