import { getLanguage } from 'obsidian';
import { CaligulaSettings, resolveLanguage } from './types.ts';

const es = {
  insert: 'Insertar cita estética', insertMenu: 'Insertar cita (Caligula)', quote: 'Cita',
  author: 'Autor', source: 'Fuente o libro', default: 'Predeterminado', preview: 'Vista previa',
  quoteDesc: 'Soporta formato Markdown (**negrita**, *cursiva*, [[enlaces]]).', quotePlaceholder: 'Escribe o pega la cita aquí...',
  optional: 'Opcional', authorPlaceholder: 'Ej. Marco Aurelio', sourcePlaceholder: 'Ej. Meditaciones, Libro IV',
  style: 'Estilo (Preset)', currentPreset: 'Predeterminado actual: ', format: 'Formato de texto', currentFormat: 'Predeterminado actual: ',
  cancel: 'Cancelar', insertQuote: 'Insertar cita', missingQuote: 'Escribe el texto de la cita antes de insertar.',
  emptyPreview: 'Tu cita estética aparecerá aquí...',
  settingsTitle: 'Tarjetas de citas', hero: 'Transforma tus citas en tarjetas editoriales y estéticas con múltiples estilos personalizables, soporte completo de Markdown, atribución automática de autor y fuente, y vista previa en vivo.',
  creator: 'Creado por abismalmx', defaultPreset: 'Preset visual por defecto', presetDesc: 'Estilo aplicado a las citas que no especifican un preset propio.',
  typography: 'Tipografía de las citas', typographyDesc: 'Elige si las citas heredan la fuente del tema o usan un estilo editorial.',
  defaultFormat: 'Formato de texto por defecto', formatDesc: 'Muestra el texto de la cita en normal, cursiva, negritas o ambos.',
  quoteMarks: 'Mostrar comillas decorativas', quoteMarksDesc: 'Añade una comilla tipográfica decorativa en los presets compatibles.',
  copyButton: 'Mostrar botón de copiar', copyDesc: 'Permite copiar rápidamente la cita y su autor al portapapeles.',
  accent: 'Color de acento personalizado', accentDesc: 'Formato hexadecimal (ej. #7c3aed). Déjalo vacío para usar el color del tema.',
  restore: 'Restaurar color del tema', restored: 'Color de acento restaurado al tema actual', language: 'Idioma',
  languageDesc: 'Elige el idioma de la interfaz. Automático usa el idioma de Obsidian.',
  auto: 'Automático (Obsidian)', english: 'Inglés', spanish: 'Español',
  copyAria: 'Copiar cita al portapapeles', copyTitle: 'Copiar cita', copied: 'Cita copiada al portapapeles',
  copyFailed: 'No se pudo copiar la cita al portapapeles', empty: 'Cita vacía',
  presets: ['Clásico editorial','Neón / Acento','Papel / Notas','Tarjeta minimalista','Revista / Cita destacada','Pergamino / Filosófico','Cristal','Archivo / Máquina de escribir','Terminal / Desarrollo'],
  fonts: ['Heredar del tema','Serif editorial','Monoespaciada'],
  emphasis: ['Normal','Cursiva','Negritas','Negritas y cursiva'],
  previewQuote: 'La **felicidad** de tu vida depende de la *calidad* de tus pensamientos.',
  previewSource: 'Meditaciones, Libro IV',
} as const;

const en = {
  insert: 'Insert Aesthetic Quote', insertMenu: 'Insert Quote (Caligula)', quote: 'Quote',
  author: 'Author', source: 'Source or book', default: 'Default', preview: 'Preview',
  quoteDesc: 'Supports Markdown (**bold**, *italic*, [[links]]).', quotePlaceholder: 'Write or paste the quote here...',
  optional: 'Optional', authorPlaceholder: 'e.g. Marcus Aurelius', sourcePlaceholder: 'e.g. Meditations, Book IV',
  style: 'Style (Preset)', currentPreset: 'Current default: ', format: 'Text format', currentFormat: 'Current default: ',
  cancel: 'Cancel', insertQuote: 'Insert quote', missingQuote: 'Enter the quote text before inserting.', emptyPreview: 'Your quote card will appear here...',
  settingsTitle: 'Quote cards', hero: 'Transform your quotes into elegant editorial cards with customizable styles, full Markdown support, automatic author and source attribution, and a live preview.',
  creator: 'Created by abismalmx', defaultPreset: 'Default visual preset', presetDesc: 'Style applied to quotes that do not specify their own preset.',
  typography: 'Quote typography', typographyDesc: 'Choose whether quotes inherit the theme font or use an editorial style.',
  defaultFormat: 'Default text format', formatDesc: 'Display quote text as normal, italic, bold, or both.',
  quoteMarks: 'Show decorative quotation marks', quoteMarksDesc: 'Add a decorative typographic quotation mark to compatible presets.',
  copyButton: 'Show copy button', copyDesc: 'Quickly copy the quote and its author to the clipboard.',
  accent: 'Custom accent color', accentDesc: 'Hexadecimal format (e.g. #7c3aed). Leave blank to use the theme color.',
  restore: 'Restore theme color', restored: 'Accent color restored to the current theme', language: 'Language',
  languageDesc: 'Choose the interface language. Automatic follows Obsidian’s language.',
  auto: 'Automatic (Obsidian)', english: 'English', spanish: 'Spanish',
  copyAria: 'Copy quote to clipboard', copyTitle: 'Copy quote', copied: 'Quote copied to clipboard',
  copyFailed: 'Could not copy quote to clipboard', empty: 'Empty quote',
  presets: ['Classic Editorial','Neon / Accent','Paper / Notes','Minimal Card','Magazine / Pull Quote','Parchment / Philosophical','Glass','Archive / Typewriter','Terminal / Dev'],
  fonts: ['Inherit from theme','Editorial serif','Monospaced'], emphasis: ['Normal','Italic','Bold','Bold and italic'],
  previewQuote: 'The **happiness** of your life depends upon the *quality* of your thoughts.',
  previewSource: 'Meditations, Book IV',
} as const;

export type TranslationKey = keyof typeof en;
export function t(settings: CaligulaSettings, key: TranslationKey): string {
  const lang = resolveLanguage(settings.language ?? 'auto', getLanguage());
  return (lang === 'es' ? es : en)[key] as string;
}
export function presetLabel(settings: CaligulaSettings, index: number): string {
  const lang = resolveLanguage(settings.language ?? 'auto', getLanguage());
  return (lang === 'es' ? es.presets : en.presets)[index] ?? '';
}
export function fontLabel(settings: CaligulaSettings, index: number): string {
  const lang = resolveLanguage(settings.language ?? 'auto', getLanguage());
  return (lang === 'es' ? es.fonts : en.fonts)[index] ?? '';
}
export function emphasisLabel(settings: CaligulaSettings, index: number): string {
  const lang = resolveLanguage(settings.language ?? 'auto', getLanguage());
  return (lang === 'es' ? es.emphasis : en.emphasis)[index] ?? '';
}
export function previewSample(settings: CaligulaSettings) {
  const lang = resolveLanguage(settings.language ?? 'auto', getLanguage());
  const strings = lang === 'es' ? es : en;
  return {
    quote: strings.previewQuote,
    author: lang === 'es' ? 'Marco Aurelio' : 'Marcus Aurelius',
    source: strings.previewSource,
  };
}
