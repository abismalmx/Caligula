import { App, Component, Notice, PluginSettingTab, Setting, requireApiVersion } from 'obsidian';
import type { SettingDefinitionItem } from 'obsidian';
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

  // `update()` belongs to the declarative settings API (Obsidian 1.13+).
  // On older releases, fall back to the imperative `display()` path.
  private refreshSettingsTab(): void {
    if (requireApiVersion('1.13.0')) {
      this.update();
    } else {
      this.display();
    }
  }

  // Obsidian 1.13+ renders and indexes these definitions; display() remains
  // as the compatibility path for Obsidian 1.8.7 through 1.12.
  getSettingDefinitions(): SettingDefinitionItem[] {
    const settings = this.plugin.settings;
    const makeSettingDefinition = (
      name: string,
      desc: string,
      build: (setting: Setting) => void,
    ) => ({
      name,
      desc,
      render: (setting: Setting) => build(setting.setName(name).setDesc(desc)),
    });

    return [
      {
        name: t(settings, 'settingsTitle'),
        searchable: false,
        render: (setting) => {
          setting.setName(t(settings, 'settingsTitle')).setHeading();
          setting.settingEl.addClass('caligula-settings-hero-title-setting');
          setting.nameEl.addClass('caligula-settings-hero-title');
          setting.infoEl.createEl('img', {
            attr: { src: logoUrl, alt: 'Caligula logo' },
            cls: 'caligula-settings-declarative-logo',
          });
          setting.infoEl.createEl('p', {
            text: t(settings, 'hero'),
            cls: 'caligula-settings-hero-desc',
          });
          setting.infoEl.createSpan({
            text: t(settings, 'creator'),
            cls: 'caligula-settings-hero-badge',
          });
        },
      },
      makeSettingDefinition(t(settings, 'defaultPreset'), t(settings, 'presetDesc'), (row) => {
        row.addDropdown((dropdown) => {
          for (const preset of QUOTE_PRESETS) {
            dropdown.addOption(preset, presetLabel(settings, QUOTE_PRESETS.indexOf(preset)));
          }
          dropdown.setValue(settings.defaultPreset).onChange(async (value) => {
            if (!isValidQuotePreset(value)) return;
            settings.defaultPreset = value;
            await this.plugin.saveSettings();
            await this.renderPreview();
          });
        });
      }),
      makeSettingDefinition(t(settings, 'typography'), t(settings, 'typographyDesc'), (row) => {
        row.addDropdown((dropdown) => {
          for (const style of QUOTE_FONT_STYLES) {
            dropdown.addOption(style, fontLabel(settings, QUOTE_FONT_STYLES.indexOf(style)));
          }
          dropdown.setValue(settings.fontStyle).onChange(async (value) => {
            if (!isValidQuoteFontStyle(value)) return;
            settings.fontStyle = value;
            await this.plugin.saveSettings();
            await this.renderPreview();
          });
        });
      }),
      makeSettingDefinition(t(settings, 'defaultFormat'), t(settings, 'formatDesc'), (row) => {
        row.addDropdown((dropdown) => {
          for (const emphasis of QUOTE_TEXT_EMPHASIS) {
            dropdown.addOption(emphasis, emphasisLabel(settings, QUOTE_TEXT_EMPHASIS.indexOf(emphasis)));
          }
          dropdown.setValue(settings.textEmphasis).onChange(async (value) => {
            if (!isValidQuoteTextEmphasis(value)) return;
            settings.textEmphasis = value;
            await this.plugin.saveSettings();
            await this.renderPreview();
          });
        });
      }),
      makeSettingDefinition(t(settings, 'quoteMarks'), t(settings, 'quoteMarksDesc'), (row) => {
        row.addToggle((toggle) => toggle.setValue(settings.showQuoteMarks).onChange(async (value) => {
          settings.showQuoteMarks = value;
          await this.plugin.saveSettings();
          await this.renderPreview();
        }));
      }),
      makeSettingDefinition(t(settings, 'copyButton'), t(settings, 'copyDesc'), (row) => {
        row.addToggle((toggle) => toggle.setValue(settings.showCopyButton).onChange(async (value) => {
          settings.showCopyButton = value;
          await this.plugin.saveSettings();
          await this.renderPreview();
        }));
      }),
      makeSettingDefinition(t(settings, 'accent'), t(settings, 'accentDesc'), (row) => {
        row.addText((text) => text.setPlaceholder('#7c3aed').setValue(settings.customAccentColor).onChange(async (value) => {
          const trimmed = value.trim();
          if (trimmed !== '' && !isValidHexColor(trimmed)) return;
          settings.customAccentColor = trimmed;
          await this.plugin.saveSettings();
          await this.renderPreview();
        }));
        row.addExtraButton((button) => button
          .setIcon('rotate-ccw')
          .setTooltip(t(settings, 'restore'))
          .onClick(async () => {
            settings.customAccentColor = '';
            await this.plugin.saveSettings();
            new Notice(t(settings, 'restored'));
            this.refreshSettingsTab();
          }));
      }),
      makeSettingDefinition(t(settings, 'language'), t(settings, 'languageDesc'), (row) => {
        row.addDropdown((dropdown) => dropdown
          .addOption('auto', t(settings, 'auto'))
          .addOption('en', t(settings, 'english'))
          .addOption('es', t(settings, 'spanish'))
          .setValue(settings.language ?? 'auto')
          .onChange(async (value) => {
            if (!isValidUiLanguage(value)) return;
            settings.language = value;
            await this.plugin.saveSettings();
            this.refreshSettingsTab();
          }));
      }),
      {
        name: t(settings, 'preview'),
        searchable: false,
        render: (setting) => {
          setting.setName(t(settings, 'preview')).setHeading();
          const container = setting.settingEl.createDiv({ cls: 'caligula-settings-preview' });
          this.previewContainerEl = container;
          void this.renderPreview();
          return () => {
            this.previewComponent?.unload();
            this.previewComponent = null;
            if (this.previewContainerEl === container) this.previewContainerEl = null;
          };
        },
      },
    ];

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
    const titleSetting = new Setting(infoEl).setName(t(this.plugin.settings, 'settingsTitle')).setHeading();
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
