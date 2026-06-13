import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { keyManager } from '@/lib/crypto/keyManager';
import { encrypt } from '@/lib/crypto/encryption';

const RESUME_MARKER_BEGIN = '___RESUME_DATA_BEGIN___';
const RESUME_MARKER_END = '___RESUME_DATA_END___';

// Cache for loaded font binary
let fontBinary: ArrayBuffer | null = null;

async function loadChineseFont(): Promise<ArrayBuffer> {
  if (fontBinary) return fontBinary;
  const response = await fetch('/fonts/NotoSansSC-Regular.otf');
  if (!response.ok) {
    throw new Error(`Failed to load Chinese font: ${response.status}`);
  }
  fontBinary = await response.arrayBuffer();
  return fontBinary;
}

export async function exportResumeToPdf(fileName: string, resumeData?: string): Promise<void> {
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

  // Add the visual screenshot
  pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);

  // Load and register Chinese font for text embedding
  try {
    const fontBuffer = await loadChineseFont();
    const fontBase64 = arrayBufferToBase64(fontBuffer);
    pdf.addFileToVFS('NotoSansSC-Regular.otf', fontBase64);
    pdf.addFont('NotoSansSC-Regular.otf', 'NotoSansSC', 'normal');
    pdf.setFont('NotoSansSC');
  } catch (e) {
    console.warn('[PDF Export] Failed to load Chinese font, falling back to default:', e);
  }

  // Embed the raw resume JSON as invisible text so it can be re-imported
  if (resumeData) {
    let embedPayload = resumeData;
    if (keyManager.isEncryptionEnabled() && keyManager.isReady()) {
      embedPayload = await encrypt(resumeData, keyManager.getKey());
    }
    const payload = RESUME_MARKER_BEGIN + embedPayload + RESUME_MARKER_END;
    pdf.setFontSize(1);
    pdf.setTextColor(255, 255, 255);
    // Split payload into chunks to avoid line-break issues in jsPDF
    const chunkSize = 2000;
    for (let i = 0; i < payload.length; i += chunkSize) {
      const chunk = payload.slice(i, i + chunkSize);
      pdf.text(chunk, 0, pdfHeight - 0.5);
    }

    // Also store in metadata as fallback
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
