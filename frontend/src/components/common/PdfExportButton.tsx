'use client';

import { Button, Menu, MenuItem } from '@mui/material';
import { PictureAsPdf } from '@mui/icons-material';
import { exportResumeToPdfV2 } from '@/lib/pdf/exportPdfV2';
import { useResumeStore } from '@/store/useResumeStore';
import { useLocale } from '@/hooks/useLocale';
import { UI } from '@/lib/i18n/uiTranslations';
import { useI18nStore } from '@/store/useI18nStore';
import { SUPPORTED_LOCALES } from '@/lib/i18n/resolveLocale';
import { usePagination } from '@/hooks/usePagination';
import { DEFAULT_TYPOGRAPHY } from '@/lib/typesetting/types';
import { useState } from 'react';

export function PdfExportButton() {
  const title = useResumeStore((s) => s.title);
  const data = useResumeStore((s) => s.data);
  const templateConfig = useResumeStore((s) => s.templateConfig);
  const { currentLocale, availableLocales } = useI18nStore();
  const setCurrentLocale = useI18nStore((s) => s.setCurrentLocale);
  const [exporting, setExporting] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const { t } = useLocale();

  const { paginationResult } = usePagination(data.blocks, templateConfig, DEFAULT_TYPOGRAPHY);

  const handleExport = async (locale?: string) => {
    setAnchorEl(null);
    setExporting(true);
    try {
      const exportLocale = locale || currentLocale;
      const prevLocale = currentLocale;
      if (exportLocale !== currentLocale) {
        setCurrentLocale(exportLocale);
        await new Promise((r) => setTimeout(r, 100));
      }
      const json = JSON.stringify({ ...data, templateConfig });
      await exportResumeToPdfV2({
        fileName: title || 'resume',
        paginationResult,
        config: templateConfig,
        typography: DEFAULT_TYPOGRAPHY,
        resumeData: json,
        locale: exportLocale,
      });
      if (exportLocale !== prevLocale) {
        setCurrentLocale(prevLocale);
      }
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setExporting(false);
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (availableLocales.length > 1) {
      setAnchorEl(e.currentTarget);
    } else {
      handleExport();
    }
  };

  return (
    <>
      <Button
        startIcon={<PictureAsPdf />}
        size="small"
        onClick={handleClick}
        disabled={exporting}
      >
        {exporting ? t(UI.exporting) : t(UI.exportPdf)}
      </Button>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
        {availableLocales.map((code) => {
          const locale = SUPPORTED_LOCALES.find((l) => l.code === code);
          return (
            <MenuItem key={code} onClick={() => handleExport(code)} sx={{ fontSize: '0.85rem' }}>
              {locale?.label || code} {code === currentLocale ? '(current)' : ''}
            </MenuItem>
          );
        })}
      </Menu>
    </>
  );
}
