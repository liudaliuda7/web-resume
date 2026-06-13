'use client';

import { TextField, TextFieldProps } from '@mui/material';
import { Localizable } from '@/types/blocks';
import { useI18nStore } from '@/store/useI18nStore';
import { resolveLocale, setLocaleValue } from '@/lib/i18n/resolveLocale';

interface LocaleTextFieldProps extends Omit<TextFieldProps, 'value' | 'onChange'> {
  localeValue: Localizable<string>;
  onLocaleChange: (newValue: Record<string, string>) => void;
}

export function LocaleTextField({ localeValue, onLocaleChange, ...props }: LocaleTextFieldProps) {
  const currentLocale = useI18nStore((s) => s.currentLocale);
  const defaultLocale = useI18nStore((s) => s.defaultLocale);

  const displayValue = resolveLocale(localeValue, currentLocale, defaultLocale);

  return (
    <TextField
      {...props}
      value={displayValue}
      onChange={(e) => {
        const updated = setLocaleValue(localeValue, currentLocale, e.target.value);
        onLocaleChange(updated);
      }}
    />
  );
}
