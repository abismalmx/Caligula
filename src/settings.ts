import { App, Component, Notice, PluginSettingTab, Setting } from 'obsidian';
import type CaligulaPlugin from './main.ts';
import {
  QUOTE_FONT_STYLES,
  QUOTE_PRESETS,
  QUOTE_TEXT_EMPHASIS,
  isValidHexColor,
  isValidQuoteFontStyle,
  isValidQuotePreset,
  isValidQuoteTextEmphasis,
  isValidUiLanguage,
} from './types.ts';
import { renderQuoteCard } from './renderer.ts';
import logoUrl from './assets/logo.png';
import { t, presetLabel, fontLabel, emphasisLabel, previewSample } from './i18n.ts';

export class CaligulaSettingTab extends PluginSettingTab {
  private readonly plugin: CaligulaPlugin;
  private previewContainerEl: HTMLElement | null = null;
  private previewComponent: Component | null = null;

  constructor(app: App, plugin: CaligulaPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    const heroEl = containerEl.createDiv({ cls: 'caligula-settings-hero' });
    const logoWrapEl = heroEl.createDiv({ cls: 'caligula-settings-hero-logo' });
    logoWrapEl.createEl('img', {
      attr: {
        src: logoUrl,
        alt: 'Caligula logo',
      },
    });

    const infoEl = heroEl.createDiv({ cls: 'caligula-settings-hero-info' });
    const titleSetting = new Setting(infoEl).setName('Caligula').setHeading();
    titleSetting.settingEl.addClass('caligula-settings-hero-title-setting');
    titleSetting.nameEl.addClass('caligula-settings-hero-title');
    infoEl.createEl('p', {
      text: t(this.plugin.settings, 'hero'),
      cls: 'caligula-settings-hero-desc',
    });
    infoEl.createSpan({
      text: t(this.plugin.settings, 'creator'),
      cls: 'caligula-settings-hero-badge',
    });

    new Setting(containerEl)
      .setName(t(this.plugin.settings, 'defaultPreset'))
      .setDesc(t(this.plugin.settings, 'presetDesc'))
      .addDropdown((dropdown) => {
        for (const preset of QUOTE_PRESETS) {
          dropdown.addOption(preset, presetLabel(this.plugin.settings, QUOTE_PRESETS.indexOf(preset)));
        }
        dropdown
          .setValue(this.plugin.settings.defaultPreset)
          .onChange(async (value) => {
            if (isValidQuotePreset(value)) {
              this.plugin.settings.defaultPreset = value;
              await this.plugin.saveSettings();
              await this.renderPreview();
            }
          });
      });

    new Setting(containerEl)
      .setName(t(this.plugin.settings, 'typography'))
      .setDesc(t(this.plugin.settings, 'typographyDesc'))
      .addDropdown((dropdown) => {
        for (const style of QUOTE_FONT_STYLES) {
          dropdown.addOption(style, fontLabel(this.plugin.settings, QUOTE_FONT_STYLES.indexOf(style)));
        }
        dropdown
          .setValue(this.plugin.settings.fontStyle)
          .onChange(async (value) => {
            if (isValidQuoteFontStyle(value)) {
              this.plugin.settings.fontStyle = value;
              await this.plugin.saveSettings();
              await this.renderPreview();
            }
          });
      });

    new Setting(containerEl)
      .setName(t(this.plugin.settings, 'defaultFormat'))
      .setDesc(t(this.plugin.settings, 'formatDesc'))
      .addDropdown((dropdown) => {
        for (const emphasis of QUOTE_TEXT_EMPHASIS) {
          dropdown.addOption(emphasis, emphasisLabel(this.plugin.settings, QUOTE_TEXT_EMPHASIS.indexOf(emphasis)));
        }
        dropdown
          .setValue(this.plugin.settings.textEmphasis)
          .onChange(async (value) => {
            if (isValidQuoteTextEmphasis(value)) {
              this.plugin.settings.textEmphasis = value;
              await this.plugin.saveSettings();
              await this.renderPreview();
            }
          });
      });

    new Setting(containerEl)
      .setName(t(this.plugin.settings, 'quoteMarks'))
      .setDesc(t(this.plugin.settings, 'quoteMarksDesc'))
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.showQuoteMarks)
          .onChange(async (value) => {
            this.plugin.settings.showQuoteMarks = value;
            await this.plugin.saveSettings();
            await this.renderPreview();
          }),
      );

    new Setting(containerEl)
      .setName(t(this.plugin.settings, 'copyButton'))
      .setDesc(t(this.plugin.settings, 'copyDesc'))
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.showCopyButton)
          .onChange(async (value) => {
            this.plugin.settings.showCopyButton = value;
            await this.plugin.saveSettings();
            await this.renderPreview();
          }),
      );

    new Setting(containerEl)
      .setName(t(this.plugin.settings, 'accent'))
      .setDesc(t(this.plugin.settings, 'accentDesc'))
      .addText((text) =>
        text
          .setPlaceholder('#7c3aed')
          .setValue(this.plugin.settings.customAccentColor)
          .onChange(async (value) => {
            const trimmed = value.trim();
            if (trimmed === '' || isValidHexColor(trimmed)) {
              this.plugin.settings.customAccentColor = trimmed;
              await this.plugin.saveSettings();
              await this.renderPreview();
            }
          }),
      )
      .addExtraButton((btn) =>
        btn
          .setIcon('rotate-ccw')
          .setTooltip(t(this.plugin.settings, 'restore'))
          .onClick(async () => {
            this.plugin.settings.customAccentColor = '';
            await this.plugin.saveSettings();
            new Notice(t(this.plugin.settings, 'restored'));
            this.display();
          }),
      );

    new Setting(containerEl)
      .setName(t(this.plugin.settings, 'language'))
      .setDesc(t(this.plugin.settings, 'languageDesc'))
      .addDropdown((dropdown) => {
        dropdown.addOption('auto', t(this.plugin.settings, 'auto'));
        dropdown.addOption('en', t(this.plugin.settings, 'english'));
        dropdown.addOption('es', t(this.plugin.settings, 'spanish'));
        dropdown.setValue(this.plugin.settings.language ?? 'auto').onChange(async (value) => {
          if (isValidUiLanguage(value)) {
            this.plugin.settings.language = value;
            await this.plugin.saveSettings();
            this.display();
          }
        });
      });

    new Setting(containerEl)
      .setName(t(this.plugin.settings, 'preview'))
      .setHeading();
    this.previewContainerEl = containerEl.createDiv({
      cls: 'caligula-settings-preview',
    });
    void this.renderPreview();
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
      data: previewSample(this.plugin.settings),
      settings: this.plugin.settings,
      sourcePath: '',
      component: this.previewComponent,
    });
  }

  hide(): void {
    this.previewComponent?.unload();
    this.previewComponent = null;
    this.previewContainerEl = null;
  }
}
