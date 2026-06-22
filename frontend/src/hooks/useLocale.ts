import { useI18nStore } from '@/store/useI18nStore';
import { resolveLocale, getTextDirection } from '@/lib/i18n/resolveLocale';
import { Localizable } from '@/types/blocks';

export function useLocale() {
  const uiLocale = useI18nStore((s) => s.uiLocale);
  const currentLocale = useI18nStore((s) => s.currentLocale);
  const defaultLocale = useI18nStore((s) => s.defaultLocale);

  /** Translate UI text (buttons, labels, tabs, etc.) using uiLocale */
  function t(value: Localizable<string> | undefined | null): string {
    return resolveLocale(value, uiLocale, uiLocale);
  }

  /** Translate resume content text (block labels, entries, etc.) using currentLocale */
  function tContent(value: Localizable<string> | undefined | null): string {
    return resolveLocale(value, currentLocale, defaultLocale);
  }

  const dir = getTextDirection(uiLocale);

  return { t, tContent, uiLocale, currentLocale, defaultLocale, dir };
}
