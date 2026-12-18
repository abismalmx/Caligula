import {
  type QuoteBlockData,
  isValidQuotePreset,
  isValidQuoteTextEmphasis,
} from './types.ts';

const METADATA_SEPARATOR = '---';
const KNOWN_KEYS = new Set(['author', 'source', 'preset', 'emphasis']);

/**
 * Parses the raw text inside a ```quote / ```caligula code block.
 * Supports optional key:value metadata above a `---` separator line.
 */
export function parseQuoteBlock(rawSource: string): QuoteBlockData {
  const normalized = rawSource.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const separatorIndex = lines.findIndex((line) => line.trim() === METADATA_SEPARATOR);

  if (separatorIndex === -1) {
    return { quote: normalized.trim() };
  }

  const headerLines = lines.slice(0, separatorIndex);
  const body = lines.slice(separatorIndex + 1).join('\n').trim();

  const parsed: QuoteBlockData = { quote: body };
  let recognizedKeyCount = 0;

  for (const line of headerLines) {
    const trimmed = line.trim();
    if (!trimmed) {
      continue;
    }

    const colonIndex = trimmed.indexOf(':');
    if (colonIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, colonIndex).trim().toLowerCase();
    const value = trimmed.slice(colonIndex + 1).trim();

    if (!KNOWN_KEYS.has(key)) {
      continue;
    }

    recognizedKeyCount++;
    if (!value) {
      continue;
    }

    if (key === 'author') {
      parsed.author = value;
    } else if (key === 'source') {
      parsed.source = value;
    } else if (key === 'preset') {
      const normalizedPreset = value.toLowerCase();
      if (isValidQuotePreset(normalizedPreset)) {
        parsed.preset = normalizedPreset;
      }
    } else if (key === 'emphasis') {
      const normalizedEmphasis = value.toLowerCase();
      if (isValidQuoteTextEmphasis(normalizedEmphasis)) {
        parsed.emphasis = normalizedEmphasis;
      }
    }
  }

  // If the lines before `---` contained no recognized metadata keys, treat the whole block as quote text.
  if (recognizedKeyCount === 0 && headerLines.some((l) => l.trim().length > 0)) {
    return { quote: normalized.trim() };
  }

  return parsed;
}

/**
 * Serializes QuoteBlockData into the ```quote block format.
 */
export function formatQuoteBlock(data: QuoteBlockData): string {
  const metaLines: string[] = [];

  if (data.author?.trim()) {
    metaLines.push(`author: ${data.author.trim()}`);
  }
  if (data.source?.trim()) {
    metaLines.push(`source: ${data.source.trim()}`);
  }
  if (data.preset) {
    metaLines.push(`preset: ${data.preset}`);
  }
  if (data.emphasis) {
    metaLines.push(`emphasis: ${data.emphasis}`);
  }

  const quoteText = data.quote.trim();
  const content =
    metaLines.length > 0
      ? `${metaLines.join('\n')}\n${METADATA_SEPARATOR}\n${quoteText}`
      : quoteText;

  return `\`\`\`quote\n${content}\n\`\`\``;
}

const TRAILING_AUTHOR_REGEX = /^(?:—|–|--)\s+(.+)$/;

/**
 * Extracts quote text and an optional trailing attribution line (e.g. "— Epicureo")
 * from an editor selection.
 */
export function extractSelectionQuoteAndAuthor(selection: string): {
  quote: string;
  author?: string;
} {
  const trimmed = selection.replace(/\r\n/g, '\n').trim();
  if (!trimmed) {
    return { quote: '' };
  }

  const lines = trimmed.split('\n');
  if (lines.length >= 2) {
    const lastLine = lines[lines.length - 1].trim();
    const match = lastLine.match(TRAILING_AUTHOR_REGEX);
    if (match && match[1].trim()) {
      const remainingQuote = lines.slice(0, -1).join('\n').trim();
      if (remainingQuote) {
        return {
          quote: remainingQuote,
          author: match[1].trim(),
        };
      }
    }
  }

  return { quote: trimmed };
}
