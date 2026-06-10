/**
 * AI-powered resume text parser.
 * Supports OpenRouter and direct DeepSeek (or any OpenAI-compatible) API.
 * Falls back gracefully if no API key is configured.
 */

const AI_PARSE_TIMEOUT = 30000;

export type AIProvider = 'openrouter' | 'deepseek' | 'custom';

export interface AIParseConfig {
  provider: AIProvider;
  apiKey: string;
  baseUrl: string;
  model: string;
}

const DEFAULT_CONFIGS: Record<Exclude<AIProvider, 'custom'>, { baseUrl: string; model: string }> = {
  openrouter: { baseUrl: 'https://openrouter.ai/api/v1', model: 'deepseek/deepseek-chat' },
  deepseek: { baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
};

function getConfig(): AIParseConfig | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('ai_config');
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as AIParseConfig;
      if (parsed.apiKey) return parsed;
    } catch {}
  }
  // Legacy: only apiKey stored
  const apiKey =
    (window as any).__AI_API_KEY ||
    process.env.NEXT_PUBLIC_AI_API_KEY ||
    localStorage.getItem('ai_api_key');
  if (!apiKey) return null;
  return {
    provider: 'openrouter',
    apiKey,
    baseUrl: DEFAULT_CONFIGS.openrouter.baseUrl,
    model: DEFAULT_CONFIGS.openrouter.model,
  };
}

/**
 * Store the full AI config for the current session.
 */
export function setAiConfig(config: AIParseConfig) {
  localStorage.setItem('ai_config', JSON.stringify(config));
  // Also keep legacy key for backward compatibility
  localStorage.setItem('ai_api_key', config.apiKey);
}

export function getAiConfig(): AIParseConfig | null {
  return getConfig();
}

/**
 * Store the AI API key for the current session (legacy).
 */
export function setAiApiKey(key: string) {
  localStorage.setItem('ai_api_key', key);
}

export function getAiApiKey(): string | null {
  const config = getConfig();
  return config?.apiKey ?? localStorage.getItem('ai_api_key');
}

export function clearAiApiKey() {
  localStorage.removeItem('ai_api_key');
  localStorage.removeItem('ai_config');
}

export function getDefaultConfig(provider: AIProvider): { baseUrl: string; model: string } {
  if (provider === 'custom') return { baseUrl: '', model: '' };
  return DEFAULT_CONFIGS[provider];
}

/**
 * Check if AI parsing is available (API key configured).
 */
export function isAiParseAvailable(): boolean {
  return getConfig() !== null;
}

interface AIParseResult {
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    linkedIn: string;
    website: string;
    summary: string;
  };
  workExperience: Array<{
    company: string;
    position: string;
    startDate: string;
    endDate: string;
    description: string;
  }>;
  education: Array<{
    institution: string;
    degree: string;
    field: string;
    startDate: string;
    endDate: string;
    gpa: string;
  }>;
  skills: Array<{
    category: string;
    items: string[];
  }>;
}

function buildPrompt(rawText: string): string {
  return `You are a resume parsing expert. Parse the following resume text and return a JSON object with the EXACT structure below. Extract as much detail as possible.

Resume text:
"""
${rawText.slice(0, 8000)}
"""

Return ONLY valid JSON (no markdown, no code fences) with this exact structure:
{
  "personalInfo": {
    "fullName": "Full name of the candidate",
    "email": "Email address",
    "phone": "Phone number",
    "location": "City, Country",
    "linkedIn": "LinkedIn URL or profile",
    "website": "Personal website or portfolio",
    "summary": "Professional summary or objective"
  },
  "workExperience": [
    {
      "company": "Company name",
      "position": "Job title",
      "startDate": "YYYY-MM or just YYYY",
      "endDate": "YYYY-MM or Present",
      "description": "Brief description of responsibilities and achievements"
    }
  ],
  "education": [
    {
      "institution": "School or university name",
      "degree": "Degree type (Bachelor, Master, PhD, etc.)",
      "field": "Field of study",
      "startDate": "YYYY-MM or YYYY",
      "endDate": "YYYY-MM or YYYY",
      "gpa": "GPA if mentioned, otherwise empty string"
    }
  ],
  "skills": [
    {
      "category": "Skill category (e.g. Programming Languages, Tools, Languages)",
      "items": ["skill1", "skill2"]
    }
  ]
}

Rules:
- Use "Present" for current/ongoing positions
- If a field is not found in the text, use empty string or empty array
- Parse dates as precisely as possible (YYYY-MM preferred, fallback to YYYY)
- For skills, group by category when possible
- Do NOT fabricate or hallucinate information
- If the text is garbled or unreadable, return empty fields rather than guessing`;
}

/**
 * Parse resume text using AI (DeepSeek via OpenRouter).
 * Returns null if AI is unavailable or the API call fails.
 */
export async function parseWithAI(rawText: string): Promise<{
  success: boolean;
  data?: AIParseResult;
  error?: string;
}> {
  const config = getConfig();
  if (!config) {
    return { success: false, error: 'AI parsing not configured' };
  }

  const prompt = buildPrompt(rawText);

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(new DOMException('AI 解析超时，请检查网络或 API Key')), AI_PARSE_TIMEOUT);

    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
        'HTTP-Referer': window.location.origin,
        'X-Title': 'Web Resume Builder',
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          { role: 'user', content: prompt },
        ],
        temperature: 0.1,
        max_tokens: 4096,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errText = await response.text().catch(() => 'Unknown error');
      return { success: false, error: `AI API error (${response.status}): ${errText}` };
    }

    const result = await response.json();
    const content = result.choices?.[0]?.message?.content;
    if (!content) {
      return { success: false, error: 'AI returned empty response' };
    }

    // Try to extract JSON from the response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return { success: false, error: 'AI response did not contain valid JSON' };
    }

    const parsed = JSON.parse(jsonMatch[0]);

    // Validate basic structure
    if (!parsed.personalInfo && !parsed.workExperience && !parsed.education && !parsed.skills) {
      return { success: false, error: 'AI response missing expected resume fields' };
    }

    return { success: true, data: parsed };
  } catch (e: any) {
    if (e.name === 'AbortError' || e.name === 'TimeoutError') {
      return { success: false, error: 'AI 解析超时（30 秒），请检查网络连接或 API Key 是否有效' };
    }
    // Check for CORS / network errors
    if (e instanceof TypeError && e.message === 'Failed to fetch') {
      return { success: false, error: '网络请求失败，可能是 CORS 限制。OpenRouter 需要浏览器环境，某些配置可能会阻断请求' };
    }
    return { success: false, error: e?.message || 'AI 解析出错' };
  }
}
