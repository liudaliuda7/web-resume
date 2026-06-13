import { Localizable } from '@/types/blocks';

export interface TranslationMeta {
  sourceHash: string;
  translatedAt: string;
}

export function computeSimpleHash(text: string): string {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return hash.toString(36);
}

export function isTranslationStale(
  sourceValue: Localizable<string>,
  defaultLocale: string,
  targetLocale: string,
  meta?: Record<string, TranslationMeta>
): boolean {
  if (!meta || !meta[targetLocale]) return false;
  if (typeof sourceValue === 'string') return false;
  const sourceText = sourceValue[defaultLocale] || '';
  if (!sourceText) return false;
  return computeSimpleHash(sourceText) !== meta[targetLocale].sourceHash;
}
