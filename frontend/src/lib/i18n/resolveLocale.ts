import { Localizable } from '@/types/blocks';

export function resolveLocale(value: Localizable<string> | undefined | null, locale: string, fallbackLocale: string): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  return value[locale] ?? value[fallbackLocale] ?? Object.values(value)[0] ?? '';
}

export function setLocaleValue(current: Localizable<string> | undefined | null, locale: string, newValue: string): Record<string, string> {
  if (!current || typeof current === 'string') {
    return { [locale]: newValue };
  }
  return { ...current, [locale]: newValue };
}

export function isLocalizable(value: unknown): value is Record<string, string> {
  return typeof value === 'object' && value !== null && !Array.isArray(value) &&
    Object.values(value).every(v => typeof v === 'string');
}

export function wrapInLocale(value: string | undefined | null, locale: string): Record<string, string> {
  return { [locale]: value ?? '' };
}

const CJK_REGEX = /[一-鿿㐀-䶿　-〿぀-ゟ゠-ヿ]/;

export function detectLocale(text: string): string {
  if (CJK_REGEX.test(text)) return 'zh';
  return 'en';
}

export const SUPPORTED_LOCALES = [
  { code: 'zh', label: '中文', labelEn: 'Chinese', dir: 'ltr' },
  { code: 'en', label: 'English', labelEn: 'English', dir: 'ltr' },
  { code: 'ja', label: '日本語', labelEn: 'Japanese', dir: 'ltr' },
  { code: 'ko', label: '한국어', labelEn: 'Korean', dir: 'ltr' },
  { code: 'fr', label: 'Français', labelEn: 'French', dir: 'ltr' },
  { code: 'de', label: 'Deutsch', labelEn: 'German', dir: 'ltr' },
  { code: 'es', label: 'Español', labelEn: 'Spanish', dir: 'ltr' },
  { code: 'ar', label: 'العربية', labelEn: 'Arabic', dir: 'rtl' },
  { code: 'he', label: 'עברית', labelEn: 'Hebrew', dir: 'rtl' },
] as const;

export type LocaleCode = typeof SUPPORTED_LOCALES[number]['code'];

const RTL_LOCALES = new Set(['ar', 'he']);

export function isRtlLocale(locale: string): boolean {
  return RTL_LOCALES.has(locale);
}

export function getTextDirection(locale: string): 'ltr' | 'rtl' {
  return isRtlLocale(locale) ? 'rtl' : 'ltr';
}
