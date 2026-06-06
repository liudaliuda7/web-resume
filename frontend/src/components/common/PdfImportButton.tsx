'use client';

import { Button, Snackbar, Alert } from '@mui/material';
import { Upload } from '@mui/icons-material';
import { useResumeStore } from '@/store/useResumeStore';
import { useRef, useState } from 'react';
import { ResumeData, emptyResumeData } from '@/types/resume';

export function PdfImportButton() {
  const setResumeData = useResumeStore((s) => s.setResumeData);
  const inputRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'warning' | 'error';
  }>({ open: false, message: '', severity: 'success' });

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    try {
      const { importResumeFromPdf } = await import('@/lib/pdf/importPdf');
      const result = await importResumeFromPdf(file);

      switch (result.source) {
        case 'embedded_json':
          setResumeData(result.data as ResumeData);
          setSnackbar({
            open: true,
            message: '导入成功：已从本系统导出的 PDF 恢复完整简历数据',
            severity: 'success',
          });
          break;

        case 'text_parse': {
          const merged: ResumeData = {
            ...emptyResumeData,
            ...result.data,
            personalInfo: {
              ...emptyResumeData.personalInfo,
              ...result.data.personalInfo,
            },
          };
          setResumeData(merged);
          setSnackbar({
            open: true,
            message: '导入完成：已从 PDF 文本中提取部分信息，建议核对后保存',
            severity: 'warning',
          });
          break;
        }

        case 'none':
          setSnackbar({
            open: true,
            message: '导入失败：当前 PDF 中未检测到可识别的简历数据。该 PDF 可能是纯图片格式，暂不支持导入',
            severity: 'error',
          });
          break;
      }
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: `导入失败：${err?.message || '文件读取异常，请确认 PDF 文件未损坏'}`,
        severity: 'error',
      });
    } finally {
      setImporting(false);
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
        disabled={importing}
      >
        {importing ? 'Importing...' : 'Import PDF'}
      </Button>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
      >
        <Alert severity={snackbar.severity} variant="filled" sx={{ whiteSpace: 'pre-line' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}
