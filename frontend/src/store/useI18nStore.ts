import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

export interface GlossaryEntry {
  id: string;
  term: string;
  locale: string;
  translation: string;
}

interface I18nState {
  uiLocale: string;          // UI interface language (buttons, labels, etc.)
  currentLocale: string;     // Resume content language
  defaultLocale: string;
  availableLocales: string[];
  glossary: GlossaryEntry[];
  translating: boolean;
  translationProgress: number;

  setUiLocale: (locale: string) => void;
  setCurrentLocale: (locale: string) => void;
  setDefaultLocale: (locale: string) => void;
  addLocale: (locale: string) => void;
  removeLocale: (locale: string) => void;
  setAvailableLocales: (locales: string[]) => void;
  setGlossary: (entries: GlossaryEntry[]) => void;
  addGlossaryEntry: (entry: GlossaryEntry) => void;
  removeGlossaryEntry: (id: string) => void;
  setTranslating: (v: boolean) => void;
  setTranslationProgress: (v: number) => void;
  hydrateFromResume: (i18n: { defaultLocale: string; locales: string[]; glossary: Record<string, string> }) => void;
}

export const useI18nStore = create<I18nState>()(
  immer((set) => ({
    uiLocale: 'zh',
    currentLocale: 'zh',
    defaultLocale: 'zh',
    availableLocales: ['zh', 'en'],
    glossary: [],
    translating: false,
    translationProgress: 0,

    setUiLocale: (locale) =>
      set((state) => { state.uiLocale = locale; }),

    setCurrentLocale: (locale) =>
      set((state) => { state.currentLocale = locale; }),

    setDefaultLocale: (locale) =>
      set((state) => { state.defaultLocale = locale; }),

    addLocale: (locale) =>
      set((state) => {
        if (!state.availableLocales.includes(locale)) {
          state.availableLocales.push(locale);
        }
      }),

    removeLocale: (locale) =>
      set((state) => {
        state.availableLocales = state.availableLocales.filter((l) => l !== locale);
        if (state.currentLocale === locale) {
          state.currentLocale = state.defaultLocale;
        }
      }),

    setAvailableLocales: (locales) =>
      set((state) => { state.availableLocales = locales; }),

    setGlossary: (entries) =>
      set((state) => { state.glossary = entries; }),

    addGlossaryEntry: (entry) =>
      set((state) => { state.glossary.push(entry); }),

    removeGlossaryEntry: (id) =>
      set((state) => {
        state.glossary = state.glossary.filter((e) => e.id !== id);
      }),

    setTranslating: (v) =>
      set((state) => { state.translating = v; }),

    setTranslationProgress: (v) =>
      set((state) => { state.translationProgress = v; }),

    hydrateFromResume: (i18n) =>
      set((state) => {
        state.defaultLocale = i18n.defaultLocale;
        state.currentLocale = i18n.defaultLocale;
        state.availableLocales = i18n.locales;
        state.glossary = Object.entries(i18n.glossary).map(([term, translation]) => ({
          id: term,
          term,
          locale: '*',
          translation,
        }));
      }),
  }))
);
