'use client';

import { Button } from '@mui/material';
import { PictureAsPdf } from '@mui/icons-material';
import { exportResumeToPdf } from '@/lib/pdf/exportPdf';
import { useResumeStore } from '@/store/useResumeStore';
import { useState } from 'react';

export function PdfExportButton() {
  const title = useResumeStore((s) => s.title);
  const data = useResumeStore((s) => s.data);
  const templateConfig = useResumeStore((s) => s.templateConfig);
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      const json = JSON.stringify({ ...data, templateConfig });
      await exportResumeToPdf(title || 'resume', json);
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <Button
      startIcon={<PictureAsPdf />}
      size="small"
      onClick={handleExport}
      disabled={exporting}
    >
      {exporting ? 'Exporting...' : 'Export PDF'}
    </Button>
  );
}
