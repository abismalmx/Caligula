export const QUOTE_PRESETS = [
  'classic',
  'neon',
  'paper',
  'minimal',
  'magazine',
  'parchment',
  'glass',
  'typewriter',
  'terminal',
] as const;
export type QuotePreset = (typeof QUOTE_PRESETS)[number];

export const QUOTE_FONT_STYLES = ['inherit', 'serif', 'mono'] as const;
export type QuoteFontStyle = (typeof QUOTE_FONT_STYLES)[number];

export const QUOTE_TEXT_EMPHASIS = [
  'normal',
  'italic',
  'bold',
  'bold-italic',
] as const;
export type QuoteTextEmphasis = (typeof QUOTE_TEXT_EMPHASIS)[number];

export const UI_LANGUAGES = ['auto', 'en', 'es'] as const;
export type UiLanguage = (typeof UI_LANGUAGES)[number];

export const PRESET_LABELS: Record<QuotePreset, string> = {
  classic: 'Classic Editorial',
  neon: 'Neon / Accent',
  paper: 'Paper / Notes',
  minimal: 'Minimal Card',
  magazine: 'Magazine / Pull Quote',
  parchment: 'Parchment / Philosophical',
  glass: 'Glass',
  typewriter: 'Archive / Typewriter',
  terminal: 'Terminal / Dev',
};

export const FONT_STYLE_LABELS: Record<QuoteFontStyle, string> = {
  inherit: 'Inherit from theme',
  serif: 'Editorial serif',
  mono: 'Monospaced',
};

export const TEXT_EMPHASIS_LABELS: Record<QuoteTextEmphasis, string> = {
  normal: 'Normal',
  italic: 'Italic',
  bold: 'Bold',
  'bold-italic': 'Bold and italic',
};

export interface CaligulaSettings {
  defaultPreset: QuotePreset;
  fontStyle: QuoteFontStyle;
  textEmphasis: QuoteTextEmphasis;
  showQuoteMarks: boolean;
  showCopyButton: boolean;
  customAccentColor: string;
  language: UiLanguage;
}

export const DEFAULT_SETTINGS: CaligulaSettings = {
  defaultPreset: 'classic',
  fontStyle: 'inherit',
  textEmphasis: 'normal',
  showQuoteMarks: true,
  showCopyButton: true,
  customAccentColor: '',
  language: 'auto',
};

export interface QuoteBlockData {
  quote: string;
  author?: string;
  source?: string;
  preset?: QuotePreset;
  emphasis?: QuoteTextEmphasis;
}

const HEX_COLOR_REGEX = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

export function isValidQuotePreset(value: string): value is QuotePreset {
  return (QUOTE_PRESETS as readonly string[]).includes(value);
}

export function isValidQuoteFontStyle(value: string): value is QuoteFontStyle {
  return (QUOTE_FONT_STYLES as readonly string[]).includes(value);
}

export function isValidQuoteTextEmphasis(
  value: string,
): value is QuoteTextEmphasis {
  return (QUOTE_TEXT_EMPHASIS as readonly string[]).includes(value);
}

export function isValidHexColor(value: string): boolean {
  return HEX_COLOR_REGEX.test(value.trim());
}

export function resolveLanguage(language: UiLanguage, obsidianLanguage: string): 'en' | 'es' {
  if (language !== 'auto') return language;
  return obsidianLanguage.toLowerCase().startsWith('es') ? 'es' : 'en';
}

export function isValidUiLanguage(value: string): value is UiLanguage {
  return (UI_LANGUAGES as readonly string[]).includes(value);
}
