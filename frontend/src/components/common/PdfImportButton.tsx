'use client';

import { Button } from '@mui/material';
import { Upload } from '@mui/icons-material';
import { useResumeStore } from '@/store/useResumeStore';
import { useRef } from 'react';
import { ResumeData, emptyResumeData } from '@/types/resume';

export function PdfImportButton() {
  const setResumeData = useResumeStore((s) => s.setResumeData);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const { importResumeFromPdf } = await import('@/lib/pdf/importPdf');
      const parsed = await importResumeFromPdf(file);
      if (!parsed.personalInfo?.fullName && !parsed.personalInfo?.email && !parsed.personalInfo?.phone) {
        console.warn('PDF import: no data extracted from the file');
        return;
      }
      const merged: ResumeData = {
        ...emptyResumeData,
        ...parsed,
        personalInfo: {
          ...emptyResumeData.personalInfo,
          ...parsed.personalInfo,
        },
      };
      setResumeData(merged);
    } catch (err) {
      console.error('Import failed:', err);
    }

    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf"
        onChange={handleImport}
        className="hidden"
      />
      <Button
        startIcon={<Upload />}
        size="small"
        onClick={() => inputRef.current?.click()}
      >
        Import PDF
      </Button>
    </>
  );
}
