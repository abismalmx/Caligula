import { App, Component, MarkdownRenderer, Notice, setIcon } from 'obsidian';
import { CaligulaSettings, QuoteBlockData, isValidHexColor } from './types.ts';
import { t } from './i18n.ts';

export interface RenderQuoteOptions {
  app: App;
  containerEl: HTMLElement;
  data: QuoteBlockData;
  settings: CaligulaSettings;
  sourcePath: string;
  component: Component;
}

function buildClipboardText(data: QuoteBlockData): string {
  const parts: string[] = [`"${data.quote.trim()}"`];
  const attribution: string[] = [];

  if (data.author) {
    attribution.push(data.author);
  }
  if (data.source) {
    attribution.push(data.source);
  }

  if (attribution.length > 0) {
    parts.push(`— ${attribution.join(', ')}`);
  }

  return parts.join('\n');
}

export async function renderQuoteCard(options: RenderQuoteOptions): Promise<void> {
  const { app, containerEl, data, settings, sourcePath, component } = options;

  containerEl.empty();

  const activePreset = data.preset ?? settings.defaultPreset;
  const activeEmphasis = data.emphasis ?? settings.textEmphasis;
  const classes = [
    'caligula-quote',
    `caligula-preset-${activePreset}`,
    `caligula-font-${settings.fontStyle}`,
    `caligula-emphasis-${activeEmphasis}`,
  ];

  if (settings.showQuoteMarks) {
    classes.push('caligula-has-marks');
  }

  const cardEl = containerEl.createEl('figure', { cls: classes.join(' ') });

  if (settings.customAccentColor && isValidHexColor(settings.customAccentColor)) {
    cardEl.style.setProperty('--caligula-accent', settings.customAccentColor.trim());
  }

  if (settings.showCopyButton && data.quote.trim().length > 0) {
    const copyBtn = cardEl.createEl('button', {
      cls: 'caligula-copy-btn',
      attr: {
        type: 'button',
        'aria-label': t(settings, 'copyAria'),
        title: t(settings, 'copyTitle'),
      },
    });
    setIcon(copyBtn, 'copy');

    let resetTimer: number | null = null;
    const handleCopy = async (event: MouseEvent): Promise<void> => {
      event.preventDefault();
      event.stopPropagation();

      try {
        await navigator.clipboard.writeText(buildClipboardText(data));
        setIcon(copyBtn, 'check');
        copyBtn.addClass('is-copied');
        new Notice(t(settings, 'copied'));

        if (resetTimer !== null) {
          window.clearTimeout(resetTimer);
        }
        resetTimer = window.setTimeout(() => {
          setIcon(copyBtn, 'copy');
          copyBtn.removeClass('is-copied');
          resetTimer = null;
        }, 1600);
      } catch {
        new Notice(t(settings, 'copyFailed'));
      }
    };
    copyBtn.addEventListener('click', (event: MouseEvent) => {
      void handleCopy(event);
    });
  }

  const bodyEl = cardEl.createEl('blockquote', { cls: 'caligula-quote-body' });

  if (!data.quote.trim()) {
    bodyEl.createEl('p', {
      cls: 'caligula-empty-state',
      text: t(settings, 'empty'),
    });
  } else {
    await MarkdownRenderer.render(app, data.quote, bodyEl, sourcePath, component);
  }

  if (data.author || data.source) {
    const footerEl = cardEl.createEl('figcaption', { cls: 'caligula-quote-footer' });

    if (data.author) {
      footerEl.createSpan({
        cls: 'caligula-quote-author',
        text: data.source ? `— ${data.author},` : `— ${data.author}`,
      });
    }

    if (data.source) {
      footerEl.createEl('cite', {
        cls: 'caligula-quote-source',
        text: data.source,
      });
    }
  }
}
