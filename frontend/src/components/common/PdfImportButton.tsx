'use client';

import { Button, Snackbar, Alert, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Tooltip } from '@mui/material';
import { Upload, Settings } from '@mui/icons-material';
import { useResumeStore } from '@/store/useResumeStore';
import { useRef, useState } from 'react';
import { ResumeData, emptyResumeData } from '@/types/resume';
import { TemplateConfig } from '@/types/template';
import { setAiApiKey, getAiApiKey, isAiParseAvailable } from '@/lib/pdf/aiParseResume';
import { ImportLoadingOverlay } from './ImportLoadingOverlay';
import api from '@/lib/api';

export function PdfImportButton() {
  const setResumeData = useResumeStore((s) => s.setResumeData);
  const setTemplateId = useResumeStore((s) => s.setTemplateId);
  const inputRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);
  const [importStage, setImportStage] = useState('');
  const [apiKeyDialogOpen, setApiKeyDialogOpen] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(getAiApiKey() || '');
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'warning' | 'error';
  }>({ open: false, message: '', severity: 'success' });

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setImportStage('正在加载 PDF 引擎...');
    try {
      const { importResumeFromPdf } = await import('@/lib/pdf/importPdf');
      const result = await importResumeFromPdf(file, setImportStage);

      switch (result.source) {
        case 'embedded_json': {
          const importedData = result.data as ResumeData & { templateConfig?: TemplateConfig };
          setResumeData(importedData);
          // Create template in backend if config is present
          if (importedData.templateConfig) {
            try {
              const tc = importedData.templateConfig;
              const tRes = await api.post('/templates', {
                name: 'Imported Template',
                layout: tc.layout,
                colors: JSON.stringify(tc.colors),
                font: JSON.stringify(tc.font),
                sections: JSON.stringify(tc.sections),
              });
              setTemplateId(tRes.data.id);
            } catch {}
          }
          setSnackbar({
            open: true,
            message: '导入成功：已从本系统导出的 PDF 恢复完整简历数据',
            severity: 'success',
          });
          break;
        }

        case 'ai_parse':
          setResumeData({
            ...emptyResumeData,
            ...result.data,
            personalInfo: {
              ...emptyResumeData.personalInfo,
              ...result.data.personalInfo,
            },
          });
          setSnackbar({
            open: true,
            message: '导入成功：AI 已从 PDF 中提取简历信息，建议核对后保存',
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

        case 'ocr_parse': {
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
            message: '导入完成：通过 OCR 识别了 PDF 内容，信息可能不准确，建议仔细核对',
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
      setImportStage('');
    }

    if (inputRef.current) inputRef.current.value = '';
  };

  const handleSaveApiKey = () => {
    if (apiKeyInput.trim()) {
      setAiApiKey(apiKeyInput.trim());
    }
    setApiKeyDialogOpen(false);
  };

  return (
    <>
      <ImportLoadingOverlay open={importing} stage={importStage} />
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
      <Tooltip title={isAiParseAvailable() ? 'AI 解析已配置 ✓' : '配置 AI API Key 可提升解析准确率'}>
        <Button
          size="small"
          onClick={() => setApiKeyDialogOpen(true)}
          sx={{ minWidth: 32, ml: 0.5 }}
        >
          <Settings fontSize="small" />
        </Button>
      </Tooltip>
      <Dialog open={apiKeyDialogOpen} onClose={() => setApiKeyDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>配置 AI 解析</DialogTitle>
        <DialogContent>
          <p style={{ marginBottom: 12, color: '#666', fontSize: 14 }}>
            填写 OpenRouter API Key 后，导入 PDF 时会用 AI（DeepSeek）自动提取简历信息，准确率远高于正则解析。
          </p>
          <TextField
            autoFocus
            label="OpenRouter API Key"
            type="password"
            fullWidth
            variant="outlined"
            value={apiKeyInput}
            onChange={(e) => setApiKeyInput(e.target.value)}
            placeholder="sk-or-v1-..."
            size="small"
          />
          <p style={{ marginTop: 8, color: '#999', fontSize: 12 }}>
            Key 仅保存在浏览器本地存储中，不会上传到服务器。
              可前往{' '}
            <a href="https://openrouter.ai/keys" target="_blank" rel="noopener noreferrer">
              openrouter.ai/keys
            </a>{' '}
            获取。
          </p>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setApiKeyDialogOpen(false)}>取消</Button>
          <Button onClick={handleSaveApiKey} variant="contained">
            保存
          </Button>
        </DialogActions>
      </Dialog>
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
