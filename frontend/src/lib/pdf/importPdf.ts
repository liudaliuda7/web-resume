import { ResumeData, emptyResumeData } from '@/types/resume';

export async function importResumeFromPdf(file: File): Promise<Partial<ResumeData>> {
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

  const arrayBuffer = await file.arrayBuffer();
  const data = new Uint8Array(arrayBuffer);
  const pdf = await pdfjsLib.getDocument({
    data,
    disableAutoFetch: true,
    disableStream: true,
  }).promise;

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

  return parseResumeText(fullText);
}

function parseResumeText(text: string): Partial<ResumeData> {
  const emailMatch = text.match(/[\w.-]+@[\w.-]+\.\w+/);
  const phoneMatch = text.match(/(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
  const lines = text.split('\n').filter((l) => l.trim());
  const firstLine = lines[0]?.trim() || '';

  return {
    ...emptyResumeData,
    personalInfo: {
      ...emptyResumeData.personalInfo,
      fullName: firstLine.length < 50 ? firstLine : '',
      email: emailMatch?.[0] || '',
      phone: phoneMatch?.[0] || '',
    },
  };
}
