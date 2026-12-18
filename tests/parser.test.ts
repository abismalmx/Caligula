import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  extractSelectionQuoteAndAuthor,
  formatQuoteBlock,
  parseQuoteBlock,
} from '../src/parser.ts';

describe('parseQuoteBlock', () => {
  it('parses plain quote text without metadata separator', () => {
    const result = parseQuoteBlock('  El conocimiento es poder.  ');
    assert.deepEqual(result, { quote: 'El conocimiento es poder.' });
  });

  it('parses full metadata and multiline quote', () => {
    const input = [
      'author: Marco Aurelio',
      'source: Meditaciones, Libro IV',
      'preset: neon',
      '---',
      'Primera línea de la cita.',
      '',
      'Segunda línea con **negrita**.',
    ].join('\n');

    const result = parseQuoteBlock(input);
    assert.deepEqual(result, {
      author: 'Marco Aurelio',
      source: 'Meditaciones, Libro IV',
      preset: 'neon',
      quote: 'Primera línea de la cita.\n\nSegunda línea con **negrita**.',
    });
  });

  it('ignores invalid preset values and keeps valid metadata', () => {
    const input = 'author: Séneca\npreset: unknown-theme\n---\nVivir es luchar.';
    const result = parseQuoteBlock(input);
    assert.deepEqual(result, {
      author: 'Séneca',
      quote: 'Vivir es luchar.',
    });
  });

  it('accepts newly added presets like parchment and terminal', () => {
    const result = parseQuoteBlock('preset: parchment\nemphasis: bold-italic\n---\nConócete a ti mismo.');
    assert.deepEqual(result, {
      preset: 'parchment',
      emphasis: 'bold-italic',
      quote: 'Conócete a ti mismo.',
    });
  });

  it('preserves additional --- lines inside the quote body', () => {
    const input = 'author: Autor\n---\nParte 1\n---\nParte 2';
    const result = parseQuoteBlock(input);
    assert.deepEqual(result, {
      author: 'Autor',
      quote: 'Parte 1\n---\nParte 2',
    });
  });

  it('treats block as plain quote if lines before --- are not metadata keys', () => {
    const input = 'Texto libre inicial\n---\nContinuación del texto';
    const result = parseQuoteBlock(input);
    assert.deepEqual(result, {
      quote: 'Texto libre inicial\n---\nContinuación del texto',
    });
  });

  it('handles empty quote body gracefully', () => {
    const input = 'author: Anónimo\n---\n   ';
    const result = parseQuoteBlock(input);
    assert.deepEqual(result, {
      author: 'Anónimo',
      quote: '',
    });
  });
});

describe('formatQuoteBlock', () => {
  it('formats quote without metadata cleanly', () => {
    const formatted = formatQuoteBlock({ quote: 'Simple y directo.' });
    assert.equal(formatted, '```quote\nSimple y directo.\n```');
  });

  it('formats quote with metadata and round-trips through parseQuoteBlock', () => {
    const original = {
      quote: 'Pienso, luego existo.',
      author: 'René Descartes',
      source: 'Discurso del método',
      preset: 'paper' as const,
    };

    const formatted = formatQuoteBlock(original);
    const inner = formatted.replace(/^```quote\n/, '').replace(/\n```$/, '');
    const reparsed = parseQuoteBlock(inner);

    assert.deepEqual(reparsed, original);
  });
});

describe('extractSelectionQuoteAndAuthor', () => {
  it('extracts trailing em-dash author from multiline selection', () => {
    const selection =
      'Acostúmbrate a pensar que la muerte nada es para nosotros.\n— Epicureo';
    assert.deepEqual(extractSelectionQuoteAndAuthor(selection), {
      quote: 'Acostúmbrate a pensar que la muerte nada es para nosotros.',
      author: 'Epicureo',
    });
  });

  it('keeps single-line selection as plain quote without splitting', () => {
    const selection = '— Solo una línea';
    assert.deepEqual(extractSelectionQuoteAndAuthor(selection), {
      quote: '— Solo una línea',
    });
  });

  it('returns plain quote when last line is not an attribution', () => {
    const selection = 'Primera línea.\nSegunda línea.';
    assert.deepEqual(extractSelectionQuoteAndAuthor(selection), {
      quote: 'Primera línea.\nSegunda línea.',
    });
  });
});
