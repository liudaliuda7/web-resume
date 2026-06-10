export type AtsDimension = 'KEYWORDS' | 'ACHIEVEMENTS' | 'FORMAT' | 'REDUNDANCY';

export interface AtsDimensionScore {
  dimension: AtsDimension;
  score: number;
  summary: string;
  findings: string[];
}

export interface AtsSuggestion {
  id: string;
  targetType: 'WORK_EXPERIENCE' | 'SKILL';
  targetId: string;
  field: string;
  originalText: string;
  suggestedText: string;
  reason: string;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface AtsAnalysisState {
  overallScore: number | null;
  dimensions: AtsDimensionScore[];
  suggestions: AtsSuggestion[];
  isAnalyzing: boolean;
  error: string | null;
  jobDescription: string;
}
