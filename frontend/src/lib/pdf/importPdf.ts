import { ResumeDataV1, ResumeDataAny, WorkExperience, Education, Skill } from '@/types/resume';
import { v4 as uuidv4 } from 'uuid';
import Tesseract from 'tesseract.js';
import { parseWithAI, isAiParseAvailable } from './aiParseResume';
import { keyManager } from '@/lib/crypto/keyManager';
import { decrypt, isEncrypted } from '@/lib/crypto/encryption';

const RESUME_MARKER_BEGIN = '___RESUME_DATA_BEGIN___';
const RESUME_MARKER_END = '___RESUME_DATA_END___';

export interface ImportResult {
  data: Partial<ResumeDataV1> | ResumeDataAny;
  source: 'embedded_json' | 'ai_parse' | 'text_parse' | 'ocr_parse' | 'none';
}

// Cache pdfjs-dist instance across calls (only loaded once)
let pdfjsPromise: Promise<any> | null = null;

async function getPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = (async () => {
      // @ts-ignore - importing from sub-path for webpack compatibility
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
      return pdfjsLib;
    })();
  }
  return pdfjsPromise;
}

export async function importResumeFromPdf(
  file: File,
  onStage?: (stage: string) => void
): Promise<ImportResult> {
  const pdfjsLib = await getPdfjs();
  onStage?.('正在读取文件...');

  const arrayBuffer = await file.arrayBuffer();
  const data = new Uint8Array(arrayBuffer);
  const pdf = await pdfjsLib.getDocument({
    data,
    disableAutoFetch: true,
    disableStream: true,
  }).promise;

  // Step 0: Try to read embedded JSON from PDF metadata first
  // This avoids Chinese encoding issues with jsPDF text embedding
  try {
    const metadata = await pdf.getMetadata();
    console.log('[PDF Import] PDF metadata:', metadata);
    const info = metadata?.info || {};
    // Check common metadata fields where JSON might be stored
    const possibleFields = ['Subject', 'subject', 'Title', 'title', 'Keywords', 'keywords', 'Description', 'description'];
    for (const field of possibleFields) {
      const value = info[field];
      if (typeof value === 'string' && value.includes(RESUME_MARKER_BEGIN)) {
        console.log('[PDF Import] Found marker in metadata field:', field);
        const jsonResult = await tryParseEmbeddedJson(value);
        if (jsonResult) {
          return { data: jsonResult, source: 'embedded_json' };
        }
      }
    }
  } catch (e) {
    console.log('[PDF Import] Metadata read error:', e);
  }

  // Extract text from all pages
  let fullText = '';
  let hasMeaningfulText = false;
  const numPages = pdf.numPages || 0;
  console.log('[PDF Import] PDF numPages:', numPages);

  onStage?.(`正在提取文本（共 ${numPages || '?'} 页）...`);

  if (numPages === 0) {
    console.log('[PDF Import] PDF has no pages, trying OCR on entire document...');
  }

  for (let i = 1; i <= numPages; i++) {
    try {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .filter((item: any) => item.str != null)
        .map((item: any) => item.str)
        .join(' ');
      fullText += pageText + '\n';
      // Check if page has meaningful text (not just PDF operators)
      const cleanText = pageText.replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, '');
      if (cleanText.length > 20) {
        hasMeaningfulText = true;
      }
    } catch (pageErr) {
      console.log(`[PDF Import] Error reading page ${i}:`, pageErr);
    }
  }

  // DEBUG: log extracted text to console
  console.log('[PDF Import] Extracted text length:', fullText.length);
  console.log('[PDF Import] Has meaningful text:', hasMeaningfulText);
  console.log('[PDF Import] First 500 chars:', fullText.slice(0, 500));
  console.log('[PDF Import] Has BEGIN marker:', fullText.includes(RESUME_MARKER_BEGIN));
  console.log('[PDF Import] Has END marker:', fullText.includes(RESUME_MARKER_END));

  // Step 1: Check for embedded JSON in extracted text (legacy PDFs)
  onStage?.('正在解析 PDF 数据...');
  const jsonResult = await tryParseEmbeddedJson(fullText);
  if (jsonResult) {
    return { data: jsonResult, source: 'embedded_json' };
  }

  // Step 2: If no meaningful text found, try OCR on rendered pages
  let sourceText = fullText;
  let isOcr = false;
  if (!hasMeaningfulText) {
    console.log('[PDF Import] No meaningful text found, trying OCR...');
    onStage?.('PDF 无文字层，正在通过 OCR 识别...');
    const ocrText = await extractTextWithOCR(pdf);
    console.log('[PDF Import] OCR text length:', ocrText.length);
    console.log('[PDF Import] OCR first 500 chars:', ocrText.slice(0, 500));
    if (ocrText.trim().length > 10) {
      sourceText = ocrText;
      isOcr = true;
    }
  }

  // Step 3: Try AI parsing if API key is configured (most reliable)
  if (isAiParseAvailable() && sourceText.trim().length > 20) {
    console.log('[PDF Import] Trying AI parsing...');
    onStage?.('正在通过 AI 解析简历信息...');
    const aiResult = await parseWithAI(sourceText);
    if (aiResult.success && aiResult.data) {
      const hasBlocks = aiResult.data.blocks && aiResult.data.blocks.length > 0;
      if (hasBlocks) {
        console.log('[PDF Import] AI parsing succeeded with', aiResult.data.blocks.length, 'blocks');
        return {
          data: aiResult.data,
          source: isOcr ? 'ocr_parse' : 'ai_parse',
        };
      }
    } else {
      console.log('[PDF Import] AI parsing failed:', aiResult.error);
    }
  }

  // Step 4: Fall back to regex-based text parsing
  const textParsed = parseResumeText(sourceText);
  const hasAnyData =
    textParsed.personalInfo?.fullName ||
    textParsed.personalInfo?.email ||
    textParsed.workExperience?.length ||
    textParsed.education?.length ||
    textParsed.skills?.length;

  if (hasAnyData) {
    return { data: textParsed, source: 'text_parse' };
  }

  return { data: {}, source: 'none' };
}

/**
 * Render PDF pages to canvas and run OCR to extract text from image-based PDFs.
 * Handles non-standard PDFs with 0 pages by rendering the entire document.
 */
async function extractTextWithOCR(pdf: any): Promise<string> {
  let allText = '';
  const numPages = pdf.numPages || 0;

  if (numPages === 0) {
    // For PDFs with no pages, try to render the entire document as a single image
    console.log('[PDF Import] PDF has 0 pages, rendering entire document for OCR...');
    try {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      if (!context) return '';

      // Use a reasonable size for the canvas
      canvas.width = 1200;
      canvas.height = 1600;

      // Fill with white background
      context.fillStyle = 'white';
      context.fillRect(0, 0, canvas.width, canvas.height);

      // Try to render page 1 even if numPages is 0 (some PDFs have this quirk)
      try {
        const page = await pdf.getPage(1);
        const viewport = page.getViewport({ scale: 2.0 });
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        context.fillStyle = 'white';
        context.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({
          canvasContext: context,
          viewport: viewport,
        }).promise;
      } catch (e) {
        console.log('[PDF Import] Could not render page 1, using blank canvas');
      }

      const dataUrl = canvas.toDataURL('image/png');
      const result = await Tesseract.recognize(dataUrl, 'chi_sim+eng', {
        logger: (m: any) => console.log('[OCR Full Doc]', m.status, m.progress),
      });
      allText += result.data.text + '\n';
    } catch (err) {
      console.error('[PDF Import] OCR error for full document:', err);
    }
    return allText;
  }

  for (let i = 1; i <= numPages; i++) {
    try {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 2.0 });

      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      if (!context) continue;

      canvas.width = viewport.width;
      canvas.height = viewport.height;

      await page.render({
        canvasContext: context,
        viewport: viewport,
      }).promise;

      const dataUrl = canvas.toDataURL('image/png');
      const result = await Tesseract.recognize(dataUrl, 'chi_sim+eng', {
        logger: (m: any) => console.log(`[OCR Page ${i}]`, m.status, m.progress),
      });
      allText += result.data.text + '\n';
    } catch (err) {
      console.error(`[OCR Page ${i}] Error:`, err);
    }
  }
  return allText;
}

/**
 * Try to extract embedded JSON data wrapped in markers.
 * Handles cases where:
 * 1. Markers are surrounded by PDF text operators like "( ... ) Tj"
 * 2. Characters in markers are spaced apart (e.g. "_ _ _ R E S U M E ...")
 * 3. Data is encrypted with ENC:1: prefix
 */
async function tryParseEmbeddedJson(text: string): Promise<Partial<ResumeDataV1> | ResumeDataAny | null> {
  // First try exact match
  const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const exactRegex = new RegExp(
    escapeRegex(RESUME_MARKER_BEGIN) +
    '([\\s\\S]*?)' +
    escapeRegex(RESUME_MARKER_END)
  );
  let match = text.match(exactRegex);

  // If no exact match, try spaced-out characters
  if (!match) {
    const spacePattern = '[\\s\\u00A0]*';
    const spacedBegin = RESUME_MARKER_BEGIN.split('').join(spacePattern);
    const spacedEnd = RESUME_MARKER_END.split('').join(spacePattern);
    const spacedRegex = new RegExp(
      spacedBegin + '([\\s\\S]*?)' + spacedEnd
    );
    match = text.match(spacedRegex);
  }

  if (!match) return null;

  let jsonStr = match[1].trim();
  if (!jsonStr) return null;

  // Check if the embedded data is encrypted
  if (isEncrypted(jsonStr) || isEncrypted(jsonStr.replace(/\s+/g, ''))) {
    const cleanEncrypted = jsonStr.replace(/\s+/g, '');
    if (!keyManager.isReady()) {
      console.log('[PDF Import] Encrypted data found but no encryption key available');
      return null;
    }
    try {
      const decrypted = await decrypt(cleanEncrypted, keyManager.getKey());
      const parsed = JSON.parse(decrypted);
      if (parsed && typeof parsed === 'object') {
        if (parsed.version === 2 && Array.isArray(parsed.blocks)) return parsed as ResumeDataAny;
        if (parsed.personalInfo || parsed.workExperience || parsed.education || parsed.skills) return parsed as Partial<ResumeDataV1>;
      }
    } catch (e) {
      console.log('[PDF Import] Failed to decrypt embedded data:', e);
    }
    return null;
  }

  // pdfjs-dist sometimes inserts spaces between every character when extracting text
  // Remove ALL whitespace and try to parse
  jsonStr = jsonStr.replace(/\s+/g, '');

  try {
    const parsed = JSON.parse(jsonStr);
    // Validate it looks like ResumeData (V1 or V2)
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.version === 2 && Array.isArray(parsed.blocks)) return parsed as ResumeDataAny;
    if (!parsed.personalInfo && !parsed.workExperience && !parsed.education && !parsed.skills) return null;
    return parsed as Partial<ResumeDataV1>;
  } catch (e) {
    console.log('[PDF Import] JSON parse error:', e);
    return null;
  }
}

/**
 * Regular expressions for extracting time ranges from resumes.
 * Supports English, numeric, and Chinese date formats.
 */
const DATE_RANGE_PATTERNS = [
  // English: "Jan 2020 - Present", "March 2021 to June 2023"
  /(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(\d{4})\s*[–\-—to]+\s*(Present|Current|Now|(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s*\d{4})/gi,
  // Numeric: "2020.01 - 2023.12", "2020/01–2023/12", "2020-01 to 2023-12"
  /(\d{4})[-/.](\d{1,2})\s*[–\-—to]+\s*(\d{4}[-/.]\d{1,2}|Present|Current|Now)/gi,
  // Chinese: "2020年1月 - 2023年12月", "2020年1月至今"
  /(\d{4})年(\d{1,2})月\s*[–\-—至到]+\s*(\d{4}年\d{1,2}月|至今|现在|当前)/gi,
  // Simple year range: "2020 - 2023", "2018–2022"
  /(\d{4})\s*[–\-—]\s*(\d{4})/g,
];

/**
 * Titles/keywords that suggest a line contains a job position/title.
 */
const POSITION_KEYWORDS = [
  /(?:engineer|developer|manager|director|intern|analyst|designer|architect|lead|head|chief|consultant|specialist|coordinator|assistant|associate|scientist|researcher|advisor|officer|president|vp|vice\s*president|cto|ceo|coo)/i,
  /(?:工程师|开发|经理|总监|主管|实习生|分析|设计|架构|负责人|顾问|专员|协调|助理|科学家|研究员|总裁|副总裁|技术官|执行官)/,
];

/**
 * Company-related keywords to help identify company name lines.
 */
const COMPANY_INDICATORS = [
  /(?:inc|ltd|limited|corp|corporation|llc|gmbh|co\b|company|group|technologies|tech|software|systems|consulting|partners|associates|solutions|enterprise|global|international|holdings)/i,
  /(?:科技有限公司|技术有限公司|信息技术|集团|股份|有限公司|有限责任公司|工作室|事务所|所)/,
];

/**
 * Section header keywords — used only to skip those lines, not for data extraction.
 */
const SECTION_HEADERS = [
  'experience', 'work experience', 'employment', 'education', 'skills',
  'professional summary', 'summary', 'projects', 'publications',
  'certifications', 'languages', 'interests', 'references',
  '工作经历', '工作经验', '教育背景', '教育经历', '技能',
  '项目经历', '项目经验', '个人总结', '自我评价', '专业技能',
  '证书', '语言', '兴趣爱好',
];

/**
 * Split text into lines, preserving the original line structure.
 */
function splitIntoLines(text: string): string[] {
  return text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
}

/**
 * Check if a line looks like a section header.
 */
function isSectionHeader(line: string): boolean {
  const lower = line.toLowerCase();
  return SECTION_HEADERS.some(h => lower.includes(h));
}

/**
 * Find all date ranges in the text and their line indices.
 */
function findDateRanges(lines: string[]): { lineIndex: number; dateStr: string; startYear: number | null; match: RegExpExecArray }[] {
  const results: { lineIndex: number; dateStr: string; startYear: number | null; match: RegExpExecArray }[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Skip section headers — they often contain date-like patterns
    if (isSectionHeader(line)) continue;

    for (const pattern of DATE_RANGE_PATTERNS) {
      pattern.lastIndex = 0;
      const match = pattern.exec(line);
      if (match) {
        // Extract the earliest year found in this line
        let startYear: number | null = null;
        for (let j = 1; j < match.length; j++) {
          const val = parseInt(match[j], 10);
          if (!isNaN(val) && val >= 1900 && val <= 2100) {
            startYear = val;
            break;
          }
        }
        results.push({
          lineIndex: i,
          dateStr: match[0].trim(),
          startYear,
          match,
        });
        break; // Only first match per line
      }
    }
  }

  return results;
}

/**
 * Determine if a line likely contains a job position/title.
 */
function looksLikePosition(line: string): boolean {
  return POSITION_KEYWORDS.some(re => re.test(line));
}

/**
 * Determine if a line likely contains a company name.
 */
function looksLikeCompany(line: string): boolean {
  if (!line || line.length < 2 || line.length > 100) return false;
  // If it looks like a position, it's not a company
  if (looksLikePosition(line)) return false;
  // If it has date patterns, it's a date line
  for (const p of DATE_RANGE_PATTERNS) {
    p.lastIndex = 0;
    if (p.test(line)) return false;
  }
  // Short lines are more likely company names
  if (line.length <= 60 && line.length >= 2) return true;
  // Check for company indicators
  return COMPANY_INDICATORS.some(re => re.test(line));
}

/**
 * Try to parse a single line as "Company | Position | DateRange" (common in ATS resumes).
 */
function tryParseCompactLine(line: string): { company?: string; position?: string; dateRange?: string } | null {
  // Pattern: "Company – Position, DateRange" or "Company - Position (DateRange)"
  const patterns = [
    // "Company – Position, DateRange" or "Company - Position, DateRange"
    /^(.+?)\s*[–\-—]\s*(.+?),\s*(.+)$/,
    // "Company | Position | DateRange"
    /^(.+?)\s*\|\s*(.+?)\s*\|\s*(.+)$/,
    // "Position at Company, DateRange"
    /^(.+?)\s+at\s+(.+?),\s*(.+)$/i,
    // "Position, Company – DateRange"
    /^(.+?),\s*(.+?)\s*[–\-—]\s*(.+)$/,
  ];

  for (const pattern of patterns) {
    const m = line.match(pattern);
    if (m) {
      const result: { company?: string; position?: string; dateRange?: string } = {};
      const [_, a, b, c] = m;

      // Determine which part is the date range
      const isDateA = DATE_RANGE_PATTERNS.some(p => { p.lastIndex = 0; return p.test(a); });
      const isDateB = DATE_RANGE_PATTERNS.some(p => { p.lastIndex = 0; return p.test(b); });
      const isDateC = DATE_RANGE_PATTERNS.some(p => { p.lastIndex = 0; return p.test(c); });

      if (isDateC) {
        result.dateRange = c.trim();
        if (looksLikeCompany(a) && looksLikePosition(b)) {
          result.company = a.trim();
          result.position = b.trim();
        } else if (looksLikePosition(a)) {
          result.position = a.trim();
          result.company = b.trim();
        } else {
          result.company = a.trim();
          result.position = b.trim();
        }
      } else if (isDateA || isDateB) {
        // Date is in the middle — less common
        const datePart = isDateA ? a : b;
        const rest1 = isDateA ? `${b} ${c}` : `${a} ${c}`;
        result.dateRange = datePart.trim();
        if (looksLikeCompany(rest1)) {
          result.company = rest1.trim();
        } else {
          result.position = rest1.trim();
        }
      } else {
        // No date found — treat all as text
        result.company = a.trim();
        result.position = b.trim();
      }
      return result;
    }
  }
  return null;
}

/**
 * Try to parse Chinese-style compact lines where date, company, and position
 * appear consecutively without clear separators.
 * Example: "2024.12-2025.06 比亚迪汽车工业有限公司   前端开发工程师  1. 主导..."
 */
function tryParseChineseCompactLine(line: string): { company?: string; position?: string; description?: string } | null {
  // Match date range at the start, then capture everything after
  const datePrefixPattern = /^\s*(\d{4}[-/.]\d{1,2}\s*[–\-—~]\s*(?:\d{4}[-/.]\d{1,2}|至今|现在|当前|Present))\s*/;
  const match = line.match(datePrefixPattern);
  if (!match) return null;

  const afterDate = line.slice(match[0].length).trim();
  if (!afterDate) return null;

  // Try to identify company and position from the remaining text
  // Strategy: look for common position keywords to split company and position
  const positionKeywords = [
    '工程师', '开发', '经理', '总监', '主管', '设计师', '架构师', '负责人',
    '顾问', '专员', '助理', '分析师', '研究员', '总裁', '副总裁', '技术官',
    '工程师', 'Developer', 'Engineer', 'Manager', 'Director', 'Lead',
    'Architect', 'Designer', 'Analyst', 'Consultant', 'Specialist',
    'Intern', '前端', '后端', '全栈', '测试', '运维', '产品', '运营',
  ];

  // Find the earliest position keyword in the text
  let positionStart = -1;
  let matchedKeyword = '';
  for (const keyword of positionKeywords) {
    const idx = afterDate.indexOf(keyword);
    if (idx !== -1 && (positionStart === -1 || idx < positionStart)) {
      positionStart = idx;
      matchedKeyword = keyword;
    }
  }

  if (positionStart === -1) {
    // No position keyword found — treat first part as company, rest as description
    return { company: afterDate, description: '' };
  }

  // Extract company (everything before the position keyword)
  const company = afterDate.slice(0, positionStart).trim();

  // Extract position: find the end of the position title
  // Position usually ends before a number (like "1."), a Chinese number, or certain punctuation
  const afterKeyword = afterDate.slice(positionStart);
  const positionEndMatch = afterKeyword.match(/^(.+?)(?=\s+\d+[.．、]|\s+[一二三四五六七八九十][、.]\s*|\s+[-–—]\s*|\s{3,}|\s+负责|\s+参与|\s+主导|\s+独立|\s+带领|$)/);
  const position = positionEndMatch ? positionEndMatch[1].trim() : afterKeyword.trim();

  // Description is everything after the position
  const descriptionStart = positionStart + position.length;
  const description = afterDate.slice(descriptionStart).trim().replace(/^[.．、\s]+/, '');

  return {
    company: company || '',
    position: position || '',
    description: description || '',
  };
}

/**
 * Parse work experience from lines using date range markers.
 */
function parseWorkExperience(lines: string[]): WorkExperience[] | undefined {
  const dateRanges = findDateRanges(lines);
  if (dateRanges.length === 0) return undefined;

  const entries: WorkExperience[] = [];

  for (const dr of dateRanges) {
    const idx = dr.lineIndex;
    const line = lines[idx];

    // Try compact format first
    const compact = tryParseCompactLine(line);
    if (compact) {
      const { startDate, endDate } = normalizeDateRange(compact.dateRange || dr.dateStr);
      entries.push({
        id: uuidv4(),
        company: compact.company || '',
        position: compact.position || '',
        startDate,
        endDate,
        description: '',
      });
      continue;
    }

    // Try Chinese compact format (date + company + position without separators)
    const chineseCompact = tryParseChineseCompactLine(line);
    if (chineseCompact && chineseCompact.company) {
      const { startDate, endDate } = normalizeDateRange(dr.dateStr);
      entries.push({
        id: uuidv4(),
        company: chineseCompact.company,
        position: chineseCompact.position || '',
        startDate,
        endDate,
        description: chineseCompact.description || '',
      });
      continue;
    }

    // Multi-line format: company and position on adjacent lines
    let company = '';
    let position = '';
    let startDate = '';
    let endDate = '';

    // Parse dates from the current line
    const dates = normalizeDateRange(dr.dateStr);
    startDate = dates.startDate;
    endDate = dates.endDate;

    // Look backward for company/position names
    const lookBackLines: string[] = [];
    for (let j = idx - 1; j >= Math.max(0, idx - 4); j--) {
      const prevLine = lines[j];
      if (isSectionHeader(prevLine)) break;
      if (dateRanges.some(d => d.lineIndex === j)) break; // Another entry
      lookBackLines.unshift(prevLine);
    }

    // Classify look-back lines
    const classified: { type: 'company' | 'position' | 'other'; text: string }[] = [];
    for (const l of lookBackLines) {
      if (looksLikePosition(l) && !looksLikeCompany(l)) {
        classified.push({ type: 'position', text: l });
      } else if (looksLikeCompany(l)) {
        classified.push({ type: 'company', text: l });
      } else {
        classified.push({ type: 'other', text: l });
      }
    }

    // Assign based on classification
    for (const c of classified) {
      if (c.type === 'company' && !company) company = c.text;
      else if (c.type === 'position' && !position) position = c.text;
      else if (c.type === 'other' && !company) company = c.text;
      else if (c.type === 'other' && !position) position = c.text;
    }

    // Also look at the current line itself (before the date text)
    const beforeDate = line.replace(dr.dateStr, '').trim();
    if (beforeDate) {
      const separators = /[|,•·\-]/;
      const parts = beforeDate.split(separators).map(s => s.trim()).filter(Boolean);
      if (parts.length >= 2 && !company) {
        company = parts[0];
        position = parts[1];
      } else if (parts.length === 1) {
        if (!position && looksLikePosition(parts[0])) position = parts[0];
        else if (!company) company = parts[0];
      }
    }

    entries.push({
      id: uuidv4(),
      company: company || '',
      position: position || '',
      startDate,
      endDate,
      description: '',
    });
  }

  return entries.length > 0 ? entries : undefined;
}

/**
 * Parse education entries using date range markers.
 */
function parseEducation(lines: string[]): Education[] | undefined {
  // Similar to work experience but with education-specific keywords
  const EDU_KEYWORDS = [
    /(?:university|college|institute|school|academy|bachelor|master|phd|doctor|b\.?s\.?|m\.?s\.?|b\.?a\.?|m\.?a\.?|diploma)/i,
    /(?:大学|学院|研究生|博士|硕士|本科|学士|专科|高中)/,
  ];

  const dateRanges = findDateRanges(lines);
  if (dateRanges.length === 0) return undefined;

  const entries: Education[] = [];

  for (const dr of dateRanges) {
    const idx = dr.lineIndex;
    const line = lines[idx];

    // Check if this entry is education-related
    const contextLines: string[] = [];
    for (let j = Math.max(0, idx - 3); j <= Math.min(idx + 1, lines.length - 1); j++) {
      contextLines.push(lines[j]);
    }
    const context = contextLines.join(' ');
    const isEducation = EDU_KEYWORDS.some(re => re.test(context));
    if (!isEducation) continue;

    let institution = '';
    let degree = '';
    let field = '';

    // Look backward for institution name
    for (let j = idx - 1; j >= Math.max(0, idx - 3); j--) {
      const prev = lines[j];
      if (isSectionHeader(prev)) break;
      if (dateRanges.some(d => d.lineIndex === j)) break;
      if (EDU_KEYWORDS.some(re => re.test(prev))) {
        institution = prev;
      } else if (!institution) {
        institution = prev;
      }
    }

    // Parse degree and field from the date line
    const beforeDate = line.replace(dr.dateStr, '').trim();
    if (beforeDate) {
      const parts = beforeDate.split(/[,|•·\-]/).map(s => s.trim()).filter(Boolean);
      if (parts.length >= 2) {
        degree = parts[0];
        field = parts.slice(1).join(' ');
      } else if (parts.length === 1) {
        field = parts[0];
      }
    }

    const { startDate, endDate } = normalizeDateRange(dr.dateStr);

    entries.push({
      id: uuidv4(),
      institution: institution || '',
      degree,
      field,
      startDate,
      endDate,
      gpa: '',
    });
  }

  return entries.length > 0 ? entries : undefined;
}

/**
 * Normalize a date range string into start/end dates.
 */
function normalizeDateRange(dateStr: string): { startDate: string; endDate: string } {
  // Chinese format: "2020年1月 - 2023年12月"
  let m = dateStr.match(/(\d{4})年(\d{1,2})月\s*[–\-—至到]+\s*(\d{4})年(\d{1,2})月/);
  if (m) return { startDate: `${m[1]}-${m[2].padStart(2, '0')}`, endDate: `${m[3]}-${m[4].padStart(2, '0')}` };

  m = dateStr.match(/(\d{4})年(\d{1,2})月\s*[–\-—至到]+\s*(至今|现在|当前)/);
  if (m) return { startDate: `${m[1]}-${m[2].padStart(2, '0')}`, endDate: 'Present' };

  // Numeric: "2020.01 - 2023.12"
  m = dateStr.match(/(\d{4})[-/.](\d{1,2})\s*[–\-—to]+\s*(\d{4})[-/.](\d{1,2})/);
  if (m) return { startDate: `${m[1]}-${m[2].padStart(2, '0')}`, endDate: `${m[3]}-${m[4].padStart(2, '0')}` };

  m = dateStr.match(/(\d{4})[-/.](\d{1,2})\s*[–\-—to]+\s*(Present|Current|Now)/i);
  if (m) return { startDate: `${m[1]}-${m[2].padStart(2, '0')}`, endDate: 'Present' };

  // English: "Jan 2020 - Mar 2023"
  const monthMap: Record<string, string> = {
    jan: '01', january: '01', feb: '02', february: '02', mar: '03', march: '03',
    apr: '04', april: '04', may: '05', jun: '06', june: '06',
    jul: '07', july: '07', aug: '08', august: '08', sep: '09', september: '09',
    oct: '10', october: '10', nov: '11', november: '11', dec: '12', december: '12',
  };
  m = dateStr.match(/(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(\d{4})\s*[–\-—to]+\s*(Present|Current|Now|(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s*\d{4})/i);
  if (m) {
    const startMonth = monthMap[m[1].toLowerCase().slice(0, 3)] || '01';
    const startYear = m[2];
    if (m[3].toLowerCase() === 'present' || m[3].toLowerCase() === 'current' || m[3].toLowerCase() === 'now') {
      return { startDate: `${startYear}-${startMonth}`, endDate: 'Present' };
    }
    const endMatch = m[3].match(/(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(\d{4})/i);
    if (endMatch) {
      const endMonth = monthMap[endMatch[1].toLowerCase().slice(0, 3)] || '01';
      const endYear = endMatch[2];
      return { startDate: `${startYear}-${startMonth}`, endDate: `${endYear}-${endMonth}` };
    }
  }

  // Simple year range: "2020 - 2023"
  m = dateStr.match(/(\d{4})\s*[–\-—]\s*(\d{4})/);
  if (m) return { startDate: m[1], endDate: m[2] };

  return { startDate: '', endDate: '' };
}

/**
 * Parse skills from text.
 * Looks for comma/semicolon-separated skill lists near "Skills" section.
 */
function parseSkills(lines: string[]): Skill[] | undefined {
  // Find the skills section
  let skillsStart = -1;
  for (let i = 0; i < lines.length; i++) {
    const lower = lines[i].toLowerCase();
    if (
      lower.includes('skills') ||
      lower.includes('technical skills') ||
      lower.includes('core competencies') ||
      lower.includes('技能') ||
      lower.includes('专业技能')
    ) {
      skillsStart = i;
      break;
    }
  }

  if (skillsStart === -1) {
    // Fallback: look for lines with many technical keywords
    const techKeywords = [
      /python|javascript|typescript|java|c\+\+|ruby|go|rust|swift|kotlin|php|sql|react|angular|vue|node|docker|kubernetes|aws|gcp|azure|git|linux|html|css|api|rest|graphql/i,
    ];
    const techLines = lines.filter(l => techKeywords.some(k => k.test(l)));
    if (techLines.length > 0) {
      const allItems = techLines.flatMap(l =>
        l.split(/[,;、|•·]/)
          .map(s => s.trim())
          .filter(s => s.length > 0 && s.length < 50)
      );
      const unique = Array.from(new Set(allItems));
      if (unique.length > 0) {
        return [{ id: uuidv4(), category: 'Skills', items: unique }];
      }
    }
    return undefined;
  }

  const items: string[] = [];
  for (let i = skillsStart + 1; i < lines.length; i++) {
    const line = lines[i];
    if (isSectionHeader(line) || findDateRanges([line]).length > 0) break;
    items.push(...line.split(/[,;、|•·\n]/).map(s => s.trim()).filter(s => s.length > 0 && s.length < 50));
  }

  const unique = Array.from(new Set(items));
  return unique.length > 0 ? [{ id: uuidv4(), category: 'Skills', items: unique }] : undefined;
}

/**
 * Parse text from a generic PDF into resume fields.
 * Uses regex patterns to extract structured data (time ranges, companies, positions)
 * instead of relying on section headers.
 */
function parseResumeText(text: string): Partial<ResumeDataV1> {
  const emailMatch = text.match(/[\w.-]+@[\w.-]+\.\w+/);
  const phoneMatch = text.match(/(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
  const lines = splitIntoLines(text);
  const firstLine = lines[0] || '';

  return {
    personalInfo: {
      fullName: firstLine.length < 50 ? firstLine : '',
      email: emailMatch?.[0] || '',
      phone: phoneMatch?.[0] || '',
      location: '',
      linkedIn: '',
      website: '',
      summary: '',
    },
    workExperience: parseWorkExperience(lines),
    education: parseEducation(lines),
    skills: parseSkills(lines),
  } as Partial<ResumeDataV1>;
}
