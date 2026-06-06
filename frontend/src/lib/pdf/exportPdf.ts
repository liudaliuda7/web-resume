import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

const RESUME_MARKER_BEGIN = '___RESUME_DATA_BEGIN___';
const RESUME_MARKER_END = '___RESUME_DATA_END___';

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

  // Embed the raw resume JSON as invisible text so it can be re-imported
  if (resumeData) {
    // Use tiny font + white color at the bottom of the page — visually invisible,
    // but extractable by pdfjs-dist text extraction
    pdf.setFontSize(1);
    pdf.setTextColor(255, 255, 255); // white on white
    pdf.text(
      RESUME_MARKER_BEGIN + resumeData + RESUME_MARKER_END,
      0,
      pdfHeight - 0.5, // bottom edge
      { maxWidth: pdfWidth }
    );
  }

  pdf.save(`${fileName}.pdf`);
}
