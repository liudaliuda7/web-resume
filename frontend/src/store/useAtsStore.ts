import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { AtsAnalysisState, AtsDimensionScore, AtsSuggestion } from '@/types/ats';

interface AtsStore extends AtsAnalysisState {
  setJobDescription: (jd: string) => void;
  startAnalysis: () => void;
  addDimensionScore: (score: AtsDimensionScore) => void;
  setSuggestions: (suggestions: AtsSuggestion[]) => void;
  setOverallScore: (score: number) => void;
  setError: (error: string) => void;
  finishAnalysis: () => void;
  acceptSuggestion: (id: string) => void;
  rejectSuggestion: (id: string) => void;
  resetAnalysis: () => void;
}

export const useAtsStore = create<AtsStore>()(
  immer((set) => ({
    overallScore: null,
    dimensions: [],
    suggestions: [],
    isAnalyzing: false,
    error: null,
    jobDescription: '',

    setJobDescription: (jd) =>
      set((state) => {
        state.jobDescription = jd;
      }),

    startAnalysis: () =>
      set((state) => {
        state.overallScore = null;
        state.dimensions = [];
        state.suggestions = [];
        state.isAnalyzing = true;
        state.error = null;
      }),

    addDimensionScore: (score) =>
      set((state) => {
        state.dimensions.push(score);
      }),

    setSuggestions: (suggestions) =>
      set((state) => {
        state.suggestions = suggestions.map((s) => ({ ...s, status: 'pending' as const }));
      }),

    setOverallScore: (score) =>
      set((state) => {
        state.overallScore = score;
      }),

    setError: (error) =>
      set((state) => {
        state.error = error;
        state.isAnalyzing = false;
      }),

    finishAnalysis: () =>
      set((state) => {
        state.isAnalyzing = false;
      }),

    acceptSuggestion: (id) =>
      set((state) => {
        const suggestion = state.suggestions.find((s) => s.id === id);
        if (suggestion) {
          suggestion.status = 'accepted';
        }
      }),

    rejectSuggestion: (id) =>
      set((state) => {
        const suggestion = state.suggestions.find((s) => s.id === id);
        if (suggestion) {
          suggestion.status = 'rejected';
        }
      }),

    resetAnalysis: () =>
      set((state) => {
        state.overallScore = null;
        state.dimensions = [];
        state.suggestions = [];
        state.isAnalyzing = false;
        state.error = null;
      }),
  }))
);
