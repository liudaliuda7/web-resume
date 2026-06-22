import { pdf } from '@react-pdf/renderer';
import React from 'react';
import { PaginationResult, TypographyConfig } from '@/lib/typesetting/types';
import { TemplateConfig } from '@/types/template';
import { ResumePdfDocument } from './pdfRenderer';
import { registerPdfFonts } from './fonts';
import { keyManager } from '@/lib/crypto/keyManager';
import { encrypt } from '@/lib/crypto/encryption';

const RESUME_MARKER_BEGIN = '___RESUME_DATA_BEGIN___';
const RESUME_MARKER_END = '___RESUME_DATA_END___';

interface ExportOptions {
  fileName: string;
  paginationResult: PaginationResult;
  config: TemplateConfig;
  typography?: TypographyConfig;
  resumeData?: string;
  locale?: string;
}

export async function exportResumeToPdfV2(options: ExportOptions): Promise<void> {
  const { fileName, paginationResult, config, typography, resumeData, locale } = options;

  registerPdfFonts();

  const doc = React.createElement(ResumePdfDocument, {
    paginationResult,
    config,
    typography,
    locale,
  });

  const blob = await pdf(doc as any).toBlob();

  if (resumeData) {
    const finalBlob = await embedMetadata(blob, resumeData);
    downloadBlob(finalBlob, `${fileName}.pdf`);
  } else {
    downloadBlob(blob, `${fileName}.pdf`);
  }
}

async function embedMetadata(pdfBlob: Blob, resumeData: string): Promise<Blob> {
  let payload = resumeData;
  if (keyManager.isEncryptionEnabled() && keyManager.isReady()) {
    payload = await encrypt(resumeData, keyManager.getKey());
  }
  const marker = RESUME_MARKER_BEGIN + payload + RESUME_MARKER_END;

  const arrayBuffer = await pdfBlob.arrayBuffer();
  const pdfBytes = new Uint8Array(arrayBuffer);
  const pdfString = new TextDecoder('latin1').decode(pdfBytes);

  const metaEntry = `/Subject (${marker.replace(/[()\\]/g, '\\$&')})`;
  const insertPos = pdfString.lastIndexOf('>>');
  if (insertPos === -1) return pdfBlob;

  const newPdf = pdfString.slice(0, insertPos) + '\n' + metaEntry + '\n' + pdfString.slice(insertPos);
  const encoder = new TextEncoder();
  return new Blob([encoder.encode(newPdf)], { type: 'application/pdf' });
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
