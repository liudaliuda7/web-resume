/**
 * AI-powered resume text parser.
 * Supports OpenRouter and direct DeepSeek (or any OpenAI-compatible) API.
 * Returns V2 block-structured data directly.
 */

import { ResumeDataV2 } from '@/types/resume';
import { ResumeBlock, HeaderBlockData, TextBlockData, TimelineBlockData, TimelineEntry, TagCloudBlockData, TagCloudCategory, ProjectsBlockData, ProjectEntry, CertificatesBlockData, CertificateEntry } from '@/types/blocks';
import { v4 as uuidv4 } from 'uuid';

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

export function setAiConfig(config: AIParseConfig) {
  localStorage.setItem('ai_config', JSON.stringify(config));
  localStorage.setItem('ai_api_key', config.apiKey);
}

export function getAiConfig(): AIParseConfig | null {
  return getConfig();
}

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

export function isAiParseAvailable(): boolean {
  return getConfig() !== null;
}

function buildPrompt(rawText: string): string {
  return `You are a resume parsing expert. Parse the following resume text and return a JSON object in "blocks" format. Identify each logical section and map it to the closest block type.

Resume text:
"""
${rawText.slice(0, 8000)}
"""

Return ONLY valid JSON (no markdown, no code fences) with this exact structure:
{
  "blocks": [
    {
      "type": "header",
      "label": "Header",
      "data": {
        "fullName": "Full name",
        "email": "email@example.com",
        "phone": "phone number",
        "location": "City, Country",
        "linkedIn": "LinkedIn URL",
        "website": "website URL"
      }
    },
    {
      "type": "text",
      "label": "Professional Summary",
      "data": { "content": "Summary or objective text" }
    },
    {
      "type": "timeline",
      "label": "Work Experience",
      "data": {
        "variant": "work",
        "entries": [
          {
            "title": "Job title / Position",
            "subtitle": "Company name",
            "startDate": "YYYY-MM",
            "endDate": "YYYY-MM or Present",
            "description": "Responsibilities and achievements, one per line"
          }
        ]
      }
    },
    {
      "type": "timeline",
      "label": "Education",
      "data": {
        "variant": "education",
        "entries": [
          {
            "title": "Degree in Field",
            "subtitle": "Institution name",
            "startDate": "YYYY-MM",
            "endDate": "YYYY-MM",
            "description": "",
            "meta": "GPA if mentioned"
          }
        ]
      }
    },
    {
      "type": "tagCloud",
      "label": "Skills",
      "data": {
        "categories": [
          { "category": "Category name", "items": ["skill1", "skill2"] }
        ]
      }
    },
    {
      "type": "projects",
      "label": "Projects",
      "data": {
        "entries": [
          {
            "name": "Project name",
            "url": "project URL if available",
            "description": "Project description",
            "technologies": ["tech1", "tech2"],
            "startDate": "YYYY-MM",
            "endDate": "YYYY-MM"
          }
        ]
      }
    },
    {
      "type": "certificates",
      "label": "Certificates",
      "data": {
        "entries": [
          { "name": "Certificate name", "issuer": "Issuing org", "date": "YYYY-MM", "url": "" }
        ]
      }
    }
  ]
}

Rules:
- ALWAYS include a "header" block as the first block
- Only include block types that have content in the resume. If there are no projects, omit the projects block entirely.
- Use "Present" for current/ongoing positions
- If a field is not found, use empty string or empty array
- Parse dates as YYYY-MM when possible, fallback to YYYY
- For skills, group by category when possible
- For work experience timeline: title = position/role, subtitle = company
- For education timeline: title = "Degree in Field", subtitle = institution, meta = GPA
- Do NOT fabricate or hallucinate information
- If the text is garbled or unreadable, return empty fields rather than guessing
- If you detect a "Projects" or "Portfolio" section, use type "projects"
- If you detect a "Certifications" or "Licenses" section, use type "certificates"`;
}

function assignBlockMetadata(rawBlocks: any[]): ResumeBlock[] {
  const blocks: ResumeBlock[] = [];
  const iconMap: Record<string, string> = {
    header: 'Person',
    text: 'Notes',
    timeline: 'Timeline',
    tagCloud: 'LocalOffer',
    list: 'FormatListBulleted',
    projects: 'Code',
    certificates: 'WorkspacePremium',
  };

  rawBlocks.forEach((raw, index) => {
    const type = raw.type || 'text';
    const block: any = {
      id: uuidv4(),
      type,
      label: raw.label || type,
      icon: iconMap[type] || 'Notes',
      visible: true,
      order: index,
      removable: type !== 'header',
      data: assignIds(type, raw.data || {}),
    };

    if (type === 'timeline' && raw.data?.variant === 'work') {
      block.icon = 'Work';
    } else if (type === 'timeline' && raw.data?.variant === 'education') {
      block.icon = 'School';
    }

    blocks.push(block as ResumeBlock);
  });

  return blocks;
}

function assignIds(type: string, data: any): any {
  switch (type) {
    case 'timeline': {
      const entries = (data.entries || []).map((e: any) => ({ ...e, id: uuidv4() }));
      return { variant: data.variant || 'generic', entries };
    }
    case 'tagCloud': {
      const categories = (data.categories || []).map((c: any) => ({ ...c, id: uuidv4() }));
      return { categories };
    }
    case 'list': {
      const items = (data.items || []).map((i: any) =>
        typeof i === 'string' ? { id: uuidv4(), text: i } : { ...i, id: uuidv4() }
      );
      return { items };
    }
    case 'projects': {
      const entries = (data.entries || []).map((e: any) => ({
        ...e,
        id: uuidv4(),
        technologies: e.technologies || [],
      }));
      return { entries };
    }
    case 'certificates': {
      const entries = (data.entries || []).map((e: any) => ({ ...e, id: uuidv4() }));
      return { entries };
    }
    default:
      return data;
  }
}

const DEBUG_SERVER_URL = 'http://127.0.0.1:7777/event';
const DEBUG_SESSION_ID = 'pdf-import-content-mismatch';
function debugLog(hypothesisId: string, location: string, msg: string, data?: any) {
  fetch(DEBUG_SERVER_URL, {
    method: 'POST',
    body: JSON.stringify({ sessionId: DEBUG_SESSION_ID, runId: 'pre', hypothesisId, location, msg: '[DEBUG] ' + msg, data: data ?? {}, ts: Date.now() }),
    headers: { 'Content-Type': 'application/json' },
  }).catch(() => {});
}

export async function parseWithAI(rawText: string): Promise<{
  success: boolean;
  data?: ResumeDataV2;
  error?: string;
}> {
  // #region debug-point A:ai-input
  debugLog('A', 'aiParseResume.ts:parseWithAI', 'AI parse input', { textLength: rawText.length, firstChars: rawText.slice(0, 300) });
  // #endregion
  const config = getConfig();
  if (!config) {
    // #region debug-point A:ai-no-config
    debugLog('A', 'aiParseResume.ts:parseWithAI', 'AI parse not configured', {});
    // #endregion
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

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return { success: false, error: 'AI response did not contain valid JSON' };
    }

    const parsed = JSON.parse(jsonMatch[0]);

    if (!parsed.blocks || !Array.isArray(parsed.blocks) || parsed.blocks.length === 0) {
      return { success: false, error: 'AI response missing blocks array' };
    }

    const blocks = assignBlockMetadata(parsed.blocks);

    // #region debug-point A:ai-output
    debugLog('A', 'aiParseResume.ts:parseWithAI', 'AI parse output', { blockCount: blocks.length, blockTypes: blocks.map((b: any) => b.type), blockLabels: blocks.map((b: any) => b.label), firstBlockData: JSON.stringify(blocks[0]?.data).slice(0, 500) });
    // #endregion

    return {
      success: true,
      data: { version: 2, blocks },
    };
  } catch (e: any) {
    if (e.name === 'AbortError' || e.name === 'TimeoutError') {
      return { success: false, error: 'AI 解析超时（30 秒），请检查网络连接或 API Key 是否有效' };
    }
    if (e instanceof TypeError && e.message === 'Failed to fetch') {
      return { success: false, error: '网络请求失败，可能是 CORS 限制。OpenRouter 需要浏览器环境，某些配置可能会阻断请求' };
    }
    return { success: false, error: e?.message || 'AI 解析出错' };
  }
}
