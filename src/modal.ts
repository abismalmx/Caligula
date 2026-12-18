import {
  App,
  Component,
  Modal,
  Notice,
  Setting,
  TextAreaComponent,
} from 'obsidian';
import {
  CaligulaSettings,
  QUOTE_PRESETS,
  QUOTE_TEXT_EMPHASIS,
  QuotePreset,
  QuoteTextEmphasis,
} from './types.ts';
import { formatQuoteBlock } from './parser.ts';
import { renderQuoteCard } from './renderer.ts';
import { t, presetLabel, emphasisLabel } from './i18n.ts';

export interface QuoteModalInitialValues {
  quote?: string;
  author?: string;
  source?: string;
}

export class QuoteInsertModal extends Modal {
  private readonly settings: CaligulaSettings;
  private readonly onSubmit: (formattedBlock: string) => void;

  private quoteText = '';
  private author = '';
  private source = '';
  private preset: QuotePreset | '' = '';
  private emphasis: QuoteTextEmphasis | '' = '';

  private previewContainerEl: HTMLElement | null = null;
  private previewComponent: Component | null = null;
  private previewDebounceTimer: number | null = null;

  constructor(
    app: App,
    settings: CaligulaSettings,
    onSubmit: (formattedBlock: string) => void,
    initialValues?: QuoteModalInitialValues,
  ) {
    super(app);
    this.settings = settings;
    this.onSubmit = onSubmit;
    if (initialValues) {
      this.quoteText = initialValues.quote ?? '';
      this.author = initialValues.author ?? '';
      this.source = initialValues.source ?? '';
    }
  }

  onOpen(): void {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass('caligula-insert-modal');

    contentEl.createEl('h2', { text: t(this.settings, 'insert') });

    let quoteInput: TextAreaComponent | null = null;

    const quoteSetting = new Setting(contentEl)
      .setName(t(this.settings, 'quote'))
      .setDesc(t(this.settings, 'quoteDesc'));

    quoteSetting.addTextArea((textArea) => {
      quoteInput = textArea;
      textArea
        .setPlaceholder(t(this.settings, 'quotePlaceholder'))
        .setValue(this.quoteText)
        .onChange((value) => {
          this.quoteText = value;
          this.schedulePreviewUpdate();
        });
      textArea.inputEl.rows = 5;
      textArea.inputEl.addClass('caligula-modal-textarea');
    });

    new Setting(contentEl)
      .setName(t(this.settings, 'author'))
      .setDesc(t(this.settings, 'optional'))
      .addText((text) =>
        text
          .setPlaceholder(t(this.settings, 'authorPlaceholder'))
          .setValue(this.author)
          .onChange((value) => {
            this.author = value;
            this.schedulePreviewUpdate();
          }),
      );

    new Setting(contentEl)
      .setName(t(this.settings, 'source'))
      .setDesc(t(this.settings, 'optional'))
      .addText((text) =>
        text
          .setPlaceholder(t(this.settings, 'sourcePlaceholder'))
          .setValue(this.source)
          .onChange((value) => {
            this.source = value;
            this.schedulePreviewUpdate();
          }),
      );

    new Setting(contentEl)
      .setName(t(this.settings, 'style'))
      .setDesc(
        `${t(this.settings, 'currentPreset')}${presetLabel(this.settings, QUOTE_PRESETS.indexOf(this.settings.defaultPreset))}.`,
      );

    const chipsEl = contentEl.createDiv({ cls: 'caligula-preset-chips' });
    const chipButtons = new Map<QuotePreset | '', HTMLButtonElement>();

    const updateActiveChip = (): void => {
      for (const [key, btn] of chipButtons.entries()) {
        btn.toggleClass('is-active', key === this.preset);
      }
    };

    const addPresetChip = (key: QuotePreset | '', label: string): void => {
      const btn = chipsEl.createEl('button', {
        text: label,
        cls: 'caligula-preset-chip',
        attr: { type: 'button' },
      });
      btn.addEventListener('click', () => {
        this.preset = key;
        updateActiveChip();
        void this.renderPreview();
      });
      chipButtons.set(key, btn);
    };

    addPresetChip('', t(this.settings, 'default'));
    for (const [index, preset] of QUOTE_PRESETS.entries()) {
      addPresetChip(preset, presetLabel(this.settings, index));
    }
    updateActiveChip();

    new Setting(contentEl)
      .setName(t(this.settings, 'format'))
      .setDesc(
        `${t(this.settings, 'currentFormat')}${emphasisLabel(this.settings, QUOTE_TEXT_EMPHASIS.indexOf(this.settings.textEmphasis))}.`,
      );

    const emphasisChipsEl = contentEl.createDiv({
      cls: 'caligula-preset-chips',
    });
    const emphasisButtons = new Map<
      QuoteTextEmphasis | '',
      HTMLButtonElement
    >();

    const updateActiveEmphasisChip = (): void => {
      for (const [key, btn] of emphasisButtons.entries()) {
        btn.toggleClass('is-active', key === this.emphasis);
      }
    };

    const addEmphasisChip = (
      key: QuoteTextEmphasis | '',
      label: string,
    ): void => {
      const btn = emphasisChipsEl.createEl('button', {
        text: label,
        cls: 'caligula-preset-chip',
        attr: { type: 'button' },
      });
      btn.addEventListener('click', () => {
        this.emphasis = key;
        updateActiveEmphasisChip();
        void this.renderPreview();
      });
      emphasisButtons.set(key, btn);
    };

    addEmphasisChip('', t(this.settings, 'default'));
    for (const [index, emphasis] of QUOTE_TEXT_EMPHASIS.entries()) {
      addEmphasisChip(emphasis, emphasisLabel(this.settings, index));
    }
    updateActiveEmphasisChip();

    const previewHeaderEl = contentEl.createDiv({
      cls: 'caligula-modal-preview-label',
    });
    previewHeaderEl.createEl('span', { text: t(this.settings, 'preview') });

    this.previewContainerEl = contentEl.createDiv({
      cls: 'caligula-settings-preview caligula-modal-preview',
    });
    void this.renderPreview();

    const actionsEl = contentEl.createDiv({ cls: 'caligula-modal-actions' });

    const cancelBtn = actionsEl.createEl('button', {
      text: t(this.settings, 'cancel'),
      attr: { type: 'button' },
    });
    cancelBtn.addEventListener('click', () => this.close());

    const submitBtn = actionsEl.createEl('button', {
      text: t(this.settings, 'insertQuote'),
      cls: 'mod-cta',
      attr: { type: 'button' },
    });
    submitBtn.addEventListener('click', () => this.handleSubmit(quoteInput));

    if (quoteInput) {
      window.setTimeout(() => quoteInput?.inputEl.focus(), 10);
    }
  }

  private handleSubmit(quoteInput: TextAreaComponent | null): void {
    if (!this.quoteText.trim()) {
      new Notice(t(this.settings, 'missingQuote'));
      quoteInput?.inputEl.focus();
      return;
    }

    const formatted = formatQuoteBlock({
      quote: this.quoteText,
      author: this.author.trim() || undefined,
      source: this.source.trim() || undefined,
      preset: this.preset || undefined,
      emphasis: this.emphasis || undefined,
    });

    this.close();
    this.onSubmit(formatted);
  }

  private schedulePreviewUpdate(): void {
    if (this.previewDebounceTimer !== null) {
      window.clearTimeout(this.previewDebounceTimer);
    }
    this.previewDebounceTimer = window.setTimeout(() => {
      this.previewDebounceTimer = null;
      void this.renderPreview();
    }, 80);
  }

  private async renderPreview(): Promise<void> {
    if (!this.previewContainerEl) {
      return;
    }

    this.previewComponent?.unload();
    this.previewComponent = new Component();
    this.previewComponent.load();

    await renderQuoteCard({
      app: this.app,
      containerEl: this.previewContainerEl,
      data: {
        quote: this.quoteText.trim() || t(this.settings, 'emptyPreview'),
        author: this.author.trim() || undefined,
        source: this.source.trim() || undefined,
        preset: this.preset || undefined,
        emphasis: this.emphasis || undefined,
      },
      settings: this.settings,
      sourcePath: '',
      component: this.previewComponent,
    });
  }

  onClose(): void {
    if (this.previewDebounceTimer !== null) {
      window.clearTimeout(this.previewDebounceTimer);
      this.previewDebounceTimer = null;
    }
    this.previewComponent?.unload();
    this.previewComponent = null;
    this.previewContainerEl = null;
    this.contentEl.empty();
  }
}
