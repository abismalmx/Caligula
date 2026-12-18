import { Editor, MarkdownRenderChild, Menu, Plugin } from 'obsidian';
import {
  CaligulaSettings,
  DEFAULT_SETTINGS,
  isValidHexColor,
  isValidQuoteFontStyle,
  isValidQuotePreset,
  isValidQuoteTextEmphasis,
  isValidUiLanguage,
} from './types.ts';
import { parseQuoteBlock, extractSelectionQuoteAndAuthor } from './parser.ts';
import { renderQuoteCard } from './renderer.ts';
import { QuoteInsertModal } from './modal.ts';
import { CaligulaSettingTab } from './settings.ts';
import { t } from './i18n.ts';

export default class CaligulaPlugin extends Plugin {
  settings: CaligulaSettings = { ...DEFAULT_SETTINGS };

  async onload(): Promise<void> {
    await this.loadSettings();

    this.addSettingTab(new CaligulaSettingTab(this.app, this));

    this.registerQuoteProcessor('quote');
    this.registerQuoteProcessor('caligula');

    this.addCommand({
      id: 'insert-aesthetic-quote',
      name: t(this.settings, 'insert'),
      editorCallback: (editor: Editor) => {
        this.openInsertModal(editor);
      },
    });

    this.registerEvent(
      this.app.workspace.on('editor-menu', (menu: Menu, editor: Editor) => {
        const capturedSelection = editor.getSelection();
        const capturedFrom = editor.getCursor('from');
        const capturedTo = editor.getCursor('to');
        const capturedHasSelection = editor.somethingSelected();

        menu.addItem((item) => {
          item
            .setTitle(t(this.settings, 'insertMenu'))
            .setIcon('quote-glyph')
            .onClick(() => {
              this.openInsertModal(editor, {
                selection: capturedSelection,
                from: capturedFrom,
                to: capturedTo,
                hasSelection: capturedHasSelection,
              });
            });
        });
      }),
    );
  }

  private registerQuoteProcessor(language: string): void {
    this.registerMarkdownCodeBlockProcessor(language, async (source, el, ctx) => {
      const renderChild = new MarkdownRenderChild(el);
      ctx.addChild(renderChild);

      const parsed = parseQuoteBlock(source);
      await renderQuoteCard({
        app: this.app,
        containerEl: el,
        data: parsed,
        settings: this.settings,
        sourcePath: ctx.sourcePath,
        component: renderChild,
      });
    });
  }

  private openInsertModal(
    editor: Editor,
    captured?: {
      selection: string;
      from: ReturnType<Editor['getCursor']>;
      to: ReturnType<Editor['getCursor']>;
      hasSelection: boolean;
    },
  ): void {
    const selection = captured ? captured.selection : editor.getSelection();
    const hasSelection = captured
      ? captured.hasSelection
      : editor.somethingSelected();
    const from = captured ? captured.from : editor.getCursor('from');
    const to = captured ? captured.to : editor.getCursor('to');

    const initialValues = selection
      ? extractSelectionQuoteAndAuthor(selection)
      : undefined;

    new QuoteInsertModal(
      this.app,
      this.settings,
      (formattedBlock) => {
        if (hasSelection) {
          const prefix = from.ch > 0 ? '\n' : '';
          editor.replaceRange(`${prefix}${formattedBlock}`, from, to);
          return;
        }

        const lineContent = editor.getLine(from.line);
        const prefix =
          from.ch > 0 || lineContent.trim().length > 0 ? '\n' : '';
        editor.replaceRange(`${prefix}${formattedBlock}\n`, from, to);
      },
      initialValues,
    ).open();
  }

  async loadSettings(): Promise<void> {
    const raw = (await this.loadData()) as Partial<CaligulaSettings> | null;
    const merged = { ...DEFAULT_SETTINGS, ...raw };

    if (!isValidQuotePreset(merged.defaultPreset)) {
      merged.defaultPreset = DEFAULT_SETTINGS.defaultPreset;
    }
    if (!isValidQuoteFontStyle(merged.fontStyle)) {
      merged.fontStyle = DEFAULT_SETTINGS.fontStyle;
    }
    if (!isValidQuoteTextEmphasis(merged.textEmphasis)) {
      merged.textEmphasis = DEFAULT_SETTINGS.textEmphasis;
    }
    if (merged.customAccentColor && !isValidHexColor(merged.customAccentColor)) {
      merged.customAccentColor = '';
    }
    if (!isValidUiLanguage(merged.language)) merged.language = DEFAULT_SETTINGS.language;

    this.settings = merged;
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }
}
