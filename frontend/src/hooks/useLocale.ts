import { useI18nStore } from '@/store/useI18nStore';
import { resolveLocale, getTextDirection } from '@/lib/i18n/resolveLocale';
import { Localizable } from '@/types/blocks';

export function useLocale() {
  const currentLocale = useI18nStore((s) => s.currentLocale);
  const defaultLocale = useI18nStore((s) => s.defaultLocale);

  function t(value: Localizable<string> | undefined | null): string {
    return resolveLocale(value, currentLocale, defaultLocale);
  }

  const dir = getTextDirection(currentLocale);

  return { t, currentLocale, defaultLocale, dir };
}
