import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { keyManager } from '@/lib/crypto/keyManager';
import { encrypt } from '@/lib/crypto/encryption';

const RESUME_MARKER_BEGIN = '___RESUME_DATA_BEGIN___';
const RESUME_MARKER_END = '___RESUME_DATA_END___';

interface FontConfig {
  file: string;
  family: string;
}

const LOCALE_FONTS: Record<string, FontConfig> = {
  zh: { file: '/fonts/NotoSansSC-Regular.otf', family: 'NotoSansSC' },
  ja: { file: '/fonts/NotoSansJP-Regular.otf', family: 'NotoSansJP' },
  ko: { file: '/fonts/NotoSansKR-Regular.otf', family: 'NotoSansKR' },
  ar: { file: '/fonts/NotoSansArabic-Regular.otf', family: 'NotoSansArabic' },
  he: { file: '/fonts/NotoSansHebrew-Regular.otf', family: 'NotoSansHebrew' },
};

const fontCache: Record<string, ArrayBuffer> = {};

async function loadFont(path: string): Promise<ArrayBuffer> {
  if (fontCache[path]) return fontCache[path];
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Failed to load font ${path}: ${response.status}`);
  }
  fontCache[path] = await response.arrayBuffer();
  return fontCache[path];
}

function getFontForLocale(locale: string): FontConfig | null {
  return LOCALE_FONTS[locale] || null;
}

export async function exportResumeToPdf(fileName: string, resumeData?: string, locale?: string): Promise<void> {
  const element = document.getElementById('resume-preview');
  if (!element) throw new Error('Preview element not found');

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();

  pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);

  const fontConfig = locale ? getFontForLocale(locale) : LOCALE_FONTS.zh;
  if (fontConfig) {
    try {
      const fontBuffer = await loadFont(fontConfig.file);
      const fontBase64 = arrayBufferToBase64(fontBuffer);
      pdf.addFileToVFS(fontConfig.file.split('/').pop()!, fontBase64);
      pdf.addFont(fontConfig.file.split('/').pop()!, fontConfig.family, 'normal');
      pdf.setFont(fontConfig.family);
    } catch (e) {
      console.warn('[PDF Export] Failed to load font for locale ' + locale + ', falling back to default:', e);
    }
  }

  if (resumeData) {
    let embedPayload = resumeData;
    if (keyManager.isEncryptionEnabled() && keyManager.isReady()) {
      embedPayload = await encrypt(resumeData, keyManager.getKey());
    }
    const payload = RESUME_MARKER_BEGIN + embedPayload + RESUME_MARKER_END;
    pdf.setFontSize(1);
    pdf.setTextColor(255, 255, 255);
    const chunkSize = 2000;
    for (let i = 0; i < payload.length; i += chunkSize) {
      const chunk = payload.slice(i, i + chunkSize);
      pdf.text(chunk, 0, pdfHeight - 0.5);
    }

    pdf.setProperties({
      subject: payload,
    });
  }

  pdf.save(`${fileName}.pdf`);
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}
