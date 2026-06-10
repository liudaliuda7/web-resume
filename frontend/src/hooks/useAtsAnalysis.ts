import { useCallback } from 'react';
import { useAtsStore } from '@/store/useAtsStore';
import { useResumeStore } from '@/store/useResumeStore';
import { getAiConfig } from '@/lib/pdf/aiParseResume';
import { AtsDimensionScore, AtsSuggestion } from '@/types/ats';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8085/api';

function parseSseEvents(text: string): Array<{ event: string; data: string }> {
  const events: Array<{ event: string; data: string }> = [];
  const blocks = text.split('\n\n');
  for (const block of blocks) {
    if (!block.trim()) continue;
    let event = 'message';
    let data = '';
    for (const line of block.split('\n')) {
      if (line.startsWith('event:')) {
        event = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        data += line.slice(5).trim();
      }
    }
    if (data) {
      events.push({ event, data });
    }
  }
  return events;
}

export function useAtsAnalysis() {
  const { startAnalysis, addDimensionScore, setSuggestions, setOverallScore, setError, finishAnalysis } = useAtsStore();
  const jobDescription = useAtsStore((s) => s.jobDescription);
  const isAnalyzing = useAtsStore((s) => s.isAnalyzing);

  const analyze = useCallback(async () => {
    const config = getAiConfig();
    if (!config?.apiKey) {
      setError('请先配置 AI API Key（在PDF导入对话框中设置）');
      return;
    }

    const resumeData = useResumeStore.getState().data;
    startAnalysis();

    try {
      const token = localStorage.getItem('web-resume-token');
      const response = await fetch(`${API_BASE}/ats/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          resumeData: JSON.stringify(resumeData),
          jobDescription: jobDescription || null,
          apiKey: config.apiKey,
          baseUrl: config.baseUrl,
          model: config.model,
        }),
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => 'Unknown error');
        setError(`请求失败 (${response.status}): ${errText}`);
        return;
      }

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const parts = buffer.split('\n\n');
        buffer = parts.pop() || '';

        for (const part of parts) {
          const events = parseSseEvents(part + '\n\n');
          for (const { event, data } of events) {
            try {
              switch (event) {
                case 'dimension': {
                  const score: AtsDimensionScore = JSON.parse(data);
                  addDimensionScore(score);
                  break;
                }
                case 'suggestions': {
                  const suggestions: AtsSuggestion[] = JSON.parse(data);
                  setSuggestions(suggestions);
                  break;
                }
                case 'complete': {
                  const { overallScore } = JSON.parse(data);
                  setOverallScore(overallScore);
                  break;
                }
                case 'error': {
                  const { message } = JSON.parse(data);
                  setError(message);
                  return;
                }
              }
            } catch (parseErr) {
              console.warn('Failed to parse SSE event:', event, data);
            }
          }
        }
      }

      finishAnalysis();
    } catch (err: any) {
      setError(err?.message || '分析请求失败');
    }
  }, [jobDescription, startAnalysis, addDimensionScore, setSuggestions, setOverallScore, setError, finishAnalysis]);

  return { analyze, isAnalyzing };
}
