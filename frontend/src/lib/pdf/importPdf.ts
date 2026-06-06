import { ResumeData, emptyResumeData } from '@/types/resume';
import { v4 as uuidv4 } from 'uuid';

const RESUME_MARKER_BEGIN = '___RESUME_DATA_BEGIN___';
const RESUME_MARKER_END = '___RESUME_DATA_END___';

export interface ImportResult {
  data: Partial<ResumeData>;
  source: 'embedded_json' | 'text_parse' | 'none';
}

export async function importResumeFromPdf(file: File): Promise<ImportResult> {
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

  const arrayBuffer = await file.arrayBuffer();
  const data = new Uint8Array(arrayBuffer);
  const pdf = await pdfjsLib.getDocument({
    data,
    disableAutoFetch: true,
    disableStream: true,
  }).promise;

  // Extract text from all pages
  let fullText = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .filter((item: any) => item.str != null)
      .map((item: any) => item.str)
      .join(' ');
    fullText += pageText + '\n';
  }

  // Step 1: Check for embedded JSON (system-exported PDFs)
  const jsonResult = tryParseEmbeddedJson(fullText);
  if (jsonResult) {
    return { data: jsonResult, source: 'embedded_json' };
  }

  // Step 2: Fall back to text-based parsing (third-party PDFs)
  const textParsed = parseResumeText(fullText);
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
 * Try to extract embedded JSON data wrapped in markers.
 */
function tryParseEmbeddedJson(text: string): Partial<ResumeData> | null {
  const beginIdx = text.indexOf(RESUME_MARKER_BEGIN);
  if (beginIdx === -1) return null;

  const contentStart = beginIdx + RESUME_MARKER_BEGIN.length;
  const endIdx = text.indexOf(RESUME_MARKER_END, contentStart);
  if (endIdx === -1) return null;

  const jsonStr = text.slice(contentStart, endIdx).trim();
  if (!jsonStr) return null;

  try {
    const parsed = JSON.parse(jsonStr);
    // Validate it looks like ResumeData
    if (!parsed || typeof parsed !== 'object') return null;
    if (!parsed.personalInfo && !parsed.workExperience && !parsed.education && !parsed.skills) return null;
    return parsed as Partial<ResumeData>;
  } catch {
    return null;
  }
}

/**
 * Parse text from a generic PDF into resume fields.
 * Handles third-party PDFs that don't have embedded JSON.
 */
function parseResumeText(text: string): Partial<ResumeData> {
  const emailMatch = text.match(/[\w.-]+@[\w.-]+\.\w+/);
  const phoneMatch = text.match(/(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const firstLine = lines[0] || '';

  // Heuristic section detection
  const sectionHeaders = ['experience', 'work experience', 'employment', 'education', 'skills', 'professional summary'];
  const sectionLines: { header: string; content: string[] }[] = [];
  let currentSection: string | null = null;

  for (const line of lines) {
    const lower = line.toLowerCase();
    const matchedHeader = sectionHeaders.find((h) => lower.includes(h));
    if (matchedHeader) {
      currentSection = matchedHeader;
      sectionLines.push({ header: currentSection, content: [] });
    } else if (currentSection) {
      sectionLines[sectionLines.length - 1].content.push(line);
    }
  }

  // Extract work experience (basic heuristic)
  const workExpSection = sectionLines.find(
    (s) => s.header === 'experience' || s.header === 'work experience' || s.header === 'employment'
  );
  const workExperience = workExpSection
    ? workExpSection.content.filter((l) => l.length > 10).map((l) => ({
        id: uuidv4(),
        company: l,
        position: '',
        startDate: '',
        endDate: '',
        description: '',
      }))
    : undefined;

  // Extract education (basic heuristic)
  const eduSection = sectionLines.find((s) => s.header === 'education');
  const education = eduSection
    ? eduSection.content.filter((l) => l.length > 10).map((l) => ({
        id: uuidv4(),
        institution: l,
        degree: '',
        field: '',
        startDate: '',
        endDate: '',
        gpa: '',
      }))
    : undefined;

  // Extract skills (basic heuristic)
  const skillsSection = sectionLines.find((s) => s.header === 'skills');
  const skills = skillsSection
    ? [{
        id: uuidv4(),
        category: 'Skills',
        items: skillsSection.content.flatMap((l) =>
          l.split(/[,;|]/).map((s) => s.trim()).filter((s) => s.length > 0)
        ),
      }]
    : undefined;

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
    workExperience,
    education,
    skills,
  } as Partial<ResumeData>;
}
