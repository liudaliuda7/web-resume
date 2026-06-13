'use client';

import { useState } from 'react';
import { Box, Chip, IconButton, Menu, MenuItem, Button, Tooltip, Dialog, DialogTitle, DialogContent, DialogActions, TextField, List, ListItem, ListItemText, ListItemSecondaryAction, LinearProgress } from '@mui/material';
import { Add, Translate, Delete, MenuBook } from '@mui/icons-material';
import { useI18nStore } from '@/store/useI18nStore';
import { useResumeStore } from '@/store/useResumeStore';
import { SUPPORTED_LOCALES } from '@/lib/i18n/resolveLocale';
import { getAiConfig } from '@/lib/pdf/aiParseResume';
import { v4 as uuidv4 } from 'uuid';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8085/api';

export function LanguageSwitcher() {
  const { currentLocale, defaultLocale, availableLocales, glossary, translating, translationProgress } = useI18nStore();
  const { setCurrentLocale, addLocale, removeLocale, addGlossaryEntry, removeGlossaryEntry, setTranslating, setTranslationProgress } = useI18nStore();
  const data = useResumeStore((s) => s.data);
  const templateConfig = useResumeStore((s) => s.templateConfig);

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [newTerm, setNewTerm] = useState('');
  const [error, setError] = useState<string | null>(null);

  const unusedLocales = SUPPORTED_LOCALES.filter((l) => !availableLocales.includes(l.code));

  const handleAddLocale = (code: string) => {
    addLocale(code);
    setAnchorEl(null);

    if (data.i18n) {
      const updatedLocales = [...data.i18n.locales, code];
      useResumeStore.setState((state) => {
        state.data.i18n.locales = updatedLocales;
        state.isDirty = true;
      });
    }
  };

  const handleRemoveLocale = (code: string) => {
    if (code === defaultLocale) return;
    removeLocale(code);

    if (data.i18n) {
      useResumeStore.setState((state) => {
        state.data.i18n.locales = state.data.i18n.locales.filter((l: string) => l !== code);
        state.isDirty = true;
      });
    }
  };

  const handleTranslate = async () => {
    const config = getAiConfig();
    if (!config?.apiKey) {
      setError('Please configure AI API Key first (in PDF import dialog)');
      return;
    }

    setError(null);
    setTranslating(true);
    setTranslationProgress(0);

    try {
      const token = localStorage.getItem('web-resume-token');
      const glossaryTerms = glossary.map((g) => g.term);
      const resumeJson = JSON.stringify({ ...data, templateConfig });

      const response = await fetch(`${API_BASE}/translate/resume`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          resumeData: resumeJson,
          sourceLocale: defaultLocale,
          targetLocale: currentLocale,
          glossaryTerms,
          apiKey: config.apiKey,
          baseUrl: config.baseUrl,
          model: config.model,
        }),
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => 'Unknown error');
        setError(`Translation failed (${response.status}): ${errText}`);
        setTranslating(false);
        return;
      }

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const parts = buffer.split('\n\n');
        buffer = parts.pop() || '';

        for (const part of parts) {
          if (!part.trim()) continue;
          let event = 'message';
          let eventData = '';
          for (const line of part.split('\n')) {
            if (line.startsWith('event:')) {
              event = line.slice(6).trim();
            } else if (line.startsWith('data:')) {
              eventData += line.slice(5).trim();
            }
          }
          if (!eventData) continue;

          try {
            switch (event) {
              case 'progress': {
                const { status } = JSON.parse(eventData);
                if (status === 'started') setTranslationProgress(10);
                if (status === 'completed') setTranslationProgress(100);
                break;
              }
              case 'result': {
                const translated = JSON.parse(eventData);
                const { templateConfig: tc, ...rest } = translated;
                useResumeStore.getState().setResumeData(rest, undefined, undefined, undefined);
                if (tc) {
                  useResumeStore.setState((state) => {
                    state.templateConfig = tc;
                  });
                }
                useResumeStore.setState((state) => {
                  state.isDirty = true;
                });
                break;
              }
              case 'error': {
                const { message } = JSON.parse(eventData);
                setError(message);
                break;
              }
            }
          } catch (parseErr) {
            console.warn('Failed to parse SSE event:', event, eventData);
          }
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Translation request failed');
    } finally {
      setTranslating(false);
      setTranslationProgress(0);
    }
  };

  const handleAddGlossaryTerm = () => {
    if (!newTerm.trim()) return;
    addGlossaryEntry({
      id: uuidv4(),
      term: newTerm.trim(),
      locale: '*',
      translation: newTerm.trim(),
    });

    if (data.i18n) {
      useResumeStore.setState((state) => {
        state.data.i18n.glossary[newTerm.trim()] = newTerm.trim();
        state.isDirty = true;
      });
    }
    setNewTerm('');
  };

  const handleRemoveGlossaryTerm = (id: string, term: string) => {
    removeGlossaryEntry(id);
    if (data.i18n) {
      useResumeStore.setState((state) => {
        delete state.data.i18n.glossary[term];
        state.isDirty = true;
      });
    }
  };

  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, px: 1.5, py: 1, borderBottom: 1, borderColor: 'divider', flexWrap: 'wrap' }}>
          {availableLocales.map((code) => {
            const locale = SUPPORTED_LOCALES.find((l) => l.code === code);
            const isDefault = code === defaultLocale;
            const isActive = code === currentLocale;
            const chipLabel = locale?.label || code.toUpperCase();

            return (
              <Tooltip key={code} title={isDefault ? 'Source language' : `Switch to ${locale?.labelEn || code}`}>
                <Chip
                  label={chipLabel}
                  size="small"
                  color={isActive ? 'primary' : 'default'}
                  variant={isActive ? 'filled' : 'outlined'}
                  onClick={() => setCurrentLocale(code)}
                  onDelete={!isDefault ? () => handleRemoveLocale(code) : undefined}
                  sx={{ fontSize: '0.75rem' }}
                />
              </Tooltip>
            );
          })}

          <Tooltip title="Add language">
            <IconButton size="small" onClick={(e) => setAnchorEl(e.currentTarget)} disabled={unusedLocales.length === 0}>
              <Add fontSize="small" />
            </IconButton>
          </Tooltip>

          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
            {unusedLocales.map((l) => (
              <MenuItem key={l.code} onClick={() => handleAddLocale(l.code)} sx={{ fontSize: '0.85rem' }}>
                {l.label} ({l.labelEn})
              </MenuItem>
            ))}
          </Menu>

          <Box sx={{ ml: 'auto', display: 'flex', gap: 0.5 }}>
            <Tooltip title="Glossary (locked terms)">
              <IconButton size="small" onClick={() => setGlossaryOpen(true)}>
                <MenuBook fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Translate to current language via LLM">
              <span>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<Translate />}
                  disabled={currentLocale === defaultLocale || translating}
                  onClick={handleTranslate}
                  sx={{ fontSize: '0.7rem', py: 0.25, minHeight: 0 }}
                >
                  {translating ? 'Translating...' : 'Translate'}
                </Button>
              </span>
            </Tooltip>
          </Box>
        </Box>
        {translating && <LinearProgress variant="indeterminate" sx={{ height: 2 }} />}
        {error && (
          <Box sx={{ px: 1.5, py: 0.5, fontSize: '0.75rem', color: 'error.main', bgcolor: 'error.light', opacity: 0.2 }}>
            {error}
          </Box>
        )}
      </Box>

      {/* Glossary Dialog */}
      <Dialog open={glossaryOpen} onClose={() => setGlossaryOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontSize: '1rem' }}>Term Glossary (Do Not Translate)</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', gap: 1, mb: 2, mt: 1 }}>
            <TextField
              size="small"
              placeholder="e.g. Kubernetes, React, Spring Boot"
              value={newTerm}
              onChange={(e) => setNewTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddGlossaryTerm()}
              fullWidth
              sx={{ '& .MuiInputBase-input': { fontSize: '0.85rem' } }}
            />
            <Button variant="contained" size="small" onClick={handleAddGlossaryTerm} disabled={!newTerm.trim()}>
              Add
            </Button>
          </Box>
          <List dense>
            {glossary.map((entry) => (
              <ListItem key={entry.id}>
                <ListItemText primary={entry.term} slotProps={{ primary: { sx: { fontSize: '0.85rem' } } }} />
                <ListItemSecondaryAction>
                  <IconButton edge="end" size="small" onClick={() => handleRemoveGlossaryTerm(entry.id, entry.term)}>
                    <Delete fontSize="small" />
                  </IconButton>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
            {glossary.length === 0 && (
              <ListItem>
                <ListItemText
                  primary="No terms added yet"
                  secondary="Terms added here will not be translated (e.g. technical terms, brand names)"
                  slotProps={{
                    primary: { sx: { fontSize: '0.85rem', color: 'text.secondary' } },
                    secondary: { sx: { fontSize: '0.75rem' } },
                  }}
                />
              </ListItem>
            )}
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setGlossaryOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
