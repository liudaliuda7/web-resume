import { Font } from '@react-pdf/renderer';

const FONT_BASE_PATH = '/fonts/';

interface FontDefinition {
  family: string;
  fonts: Array<{
    src: string;
    fontWeight?: 'normal' | 'bold';
    fontStyle?: 'normal' | 'italic';
  }>;
}

const FONT_DEFINITIONS: FontDefinition[] = [
  {
    family: 'Inter',
    fonts: [
      { src: `${FONT_BASE_PATH}Inter-Regular.ttf`, fontWeight: 'normal' },
      { src: `${FONT_BASE_PATH}Inter-Bold.ttf`, fontWeight: 'bold' },
    ],
  },
  {
    family: 'Roboto',
    fonts: [
      { src: `${FONT_BASE_PATH}Roboto-Regular.ttf`, fontWeight: 'normal' },
      { src: `${FONT_BASE_PATH}Roboto-Bold.ttf`, fontWeight: 'bold' },
      { src: `${FONT_BASE_PATH}Roboto-Italic.ttf`, fontStyle: 'italic' },
    ],
  },
  {
    family: 'Lato',
    fonts: [
      { src: `${FONT_BASE_PATH}Lato-Regular.ttf`, fontWeight: 'normal' },
      { src: `${FONT_BASE_PATH}Lato-Bold.ttf`, fontWeight: 'bold' },
      { src: `${FONT_BASE_PATH}Lato-Italic.ttf`, fontStyle: 'italic' },
    ],
  },
  {
    family: 'NotoSansSC',
    fonts: [
      { src: `${FONT_BASE_PATH}NotoSansSC-Regular.otf`, fontWeight: 'normal' },
    ],
  },
];

let registered = false;

export function registerPdfFonts(): void {
  if (registered) return;
  registered = true;

  for (const def of FONT_DEFINITIONS) {
    Font.register({
      family: def.family,
      fonts: def.fonts,
    });
  }
}

export function getPdfFontFamily(family: string): string {
  const supported = ['Inter', 'Roboto', 'Lato', 'NotoSansSC'];
  if (supported.includes(family)) return family;
  if (family === 'Source Sans Pro') return 'Inter';
  return 'Times-Roman';
}
