export interface AsciiPalette {
  baseDot: string;
  silkGlyphs: readonly string[];
  silkColors: readonly string[];
  objectGlyphs: readonly string[];
  objectColors: readonly string[];
}

export const DARK_PALETTE: AsciiPalette = {
  baseDot: 'rgba(148, 163, 184, 0.16)',
  silkGlyphs: ['·', '✢', '✳', '✶', '✻', '✽'],
  silkColors: ['#093654', '#0b517d', '#026ea6', '#0288c7', '#0ea5e9', '#38bdf8'],
  objectGlyphs: ['.', ':', '-', '=', '+', '*', '#', '%', '@'],
  objectColors: [
    '#08304c',
    '#0b4973',
    '#0c6091',
    '#027ab8',
    '#0690cf',
    '#0ea5e9',
    '#22c7eb',
    '#38bdf8',
    '#67e8f9',
  ],
};

export const LIGHT_PALETTE: AsciiPalette = {
  baseDot: 'rgba(100, 116, 139, 0.16)',
  silkGlyphs: ['·', '✢', '✳', '✶', '✻', '✽'],
  silkColors: [
    'rgba(165, 180, 252, 0.55)',
    'rgba(129, 140, 248, 0.62)',
    'rgba(99, 102, 241, 0.68)',
    'rgba(79, 70, 229, 0.72)',
    'rgba(67, 56, 202, 0.76)',
    'rgba(55, 48, 163, 0.82)',
  ],
  objectGlyphs: ['.', ':', '-', '=', '+', '*', '#', '%', '@'],
  objectColors: [
    'rgba(148, 163, 184, 0.45)',
    'rgba(165, 180, 252, 0.55)',
    'rgba(129, 140, 248, 0.62)',
    'rgba(99, 102, 241, 0.68)',
    'rgba(86, 80, 235, 0.72)',
    'rgba(79, 70, 229, 0.76)',
    'rgba(67, 56, 202, 0.8)',
    'rgba(55, 48, 163, 0.85)',
    'rgba(49, 46, 129, 0.9)',
  ],
};
