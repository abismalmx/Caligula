# User guide

**How to read this guide:** UI labels appear in **bold**; paths and code are in `monospace`. The developer guide explains the implementation. Procedures end with an expected result.

## Table of contents

1. [What Caligula is](#1-what-caligula-is-and-is-not) · 2. [Glossary](#2-glossary) · 3. [Before you start](#3-before-you-start) · 4. [Installing](#4-installing) · 5. [First run](#5-first-run) · 6. [Quote cards](#6-quote-cards) · 7. [Daily workflow](#7-the-daily-workflow) · 8. [Authoring](#8-authoring-and-note-taking) · 9. [Advanced features](#9-advanced-features) · 10. [Network features](#10-networked-features) · 11. [Backup and restore](#11-backup-and-restore) · 12. [Settings](#12-settings) · 13. [Data locations](#13-where-your-data-lives) · 14. [Shortcuts](#14-keyboard-shortcuts) · 15. [FAQ](#15-faq) · 16. [Troubleshooting](#16-troubleshooting) · 17. [Limits](#17-known-limits) · 18. [Related documents](#18-related-documents)

## 1. What Caligula is (and is not)

Think of a quote block as a small, reusable layout recipe embedded in a note. Caligula reads that recipe and presents the quote as a card. It does not publish notes, sync a vault, or manage a separate quote library.

## 2. Glossary

| Term | Meaning |
| --- | --- |
| Fenced code block | Markdown content enclosed by triple backticks. |
| Preset | One of the built-in visual card styles. |
| Metadata | Optional `author`, `source`, `preset`, or `emphasis` lines before `---`. |
| Emphasis | The default or per-block normal, italic, bold, or bold-italic text style. |
| Live preview | A rendered sample updated as you edit the insertion modal. |

## 3. Before you start

- Install Obsidian 1.8.0 or newer.
- Keep the quote in a Markdown note in your vault.
- For source installation, have Node.js and npm available.

| Platform | Support evidence |
| --- | --- |
| Desktop | Obsidian plugin API; no platform-specific native code. |
| Mobile | Manifest does not restrict the platform; mobile-specific behavior is not separately verified in this guide. |

## 4. Installing

1. Obtain `main.js`, `manifest.json`, and `styles.css` from a packaged release or build them from source using the README instructions.
2. Create `<vault>/.obsidian/plugins/caligula/` if needed and place the three files there.
3. Open **Settings → Community plugins** and enable **Caligula**.
4. Open a note containing a `quote` code block.

**Expected result:** the fenced block appears as a styled card. If it does not, check that all three files are in the folder named `caligula` and reload Obsidian.

## 5. First run

The plugin has no separate home screen. Its main surfaces are the rendered card, the insert modal, and **Settings → Caligula**. The settings page contains appearance controls, the language selector, and a live preview. The editor context menu and command palette open the insertion flow.

## 6. Quote cards

A card is generated from note text. Example:

~~~~markdown
```quote
author: Marcus Aurelius
source: Meditations, Book IV
preset: parchment
---
The happiness of your life depends upon the quality of your thoughts.
```
~~~~

Use the keys `author`, `source`, `preset`, and `emphasis` exactly as written. The separator line `---` divides metadata from quote text. Without metadata, the whole block is treated as quote text. To remove a card, edit or delete its fenced block in the note.

## 7. The daily workflow

1. In a note, select a passage or place the cursor where the block should go.
2. Open the command palette and run **Insert Aesthetic Quote**, or use **Insert Quote (Caligula)** from the editor context menu.
3. Enter the quote; optionally add author and source, then select a preset and text emphasis.
4. Check the preview and choose **Insert quote**.

**Expected result:** a `quote` block is inserted at the cursor, or replaces the selected passage. A trailing em dash author line in a multi-line selection may be extracted as attribution. Copying is done later with the card's copy button when enabled.

## 8. Authoring and note taking

The insert modal accepts Markdown in the quote field, including bold, italic, and Obsidian links. Editing the fenced block directly is also supported. The plugin does not export a separate image or document; the block remains ordinary note content and can be copied with your normal vault workflows.

## 9. Advanced features

- Per-block `preset` overrides the default visual preset.
- Per-block `emphasis` accepts `normal`, `italic`, `bold`, or `bold-italic`.
- Copy button copies quote text and available attribution as plain text; it does not copy a rendered image.
- Selection parsing recognizes a final line beginning with `—`, `–`, or `--` as an author candidate.

## 10. Networked features

Caligula has no accounts, online lookup, sync service, or networked feature to configure. Obsidian Sync, if used, is a separate Obsidian service.

## 11. Backup and restore

Caligula has no independent backup or retention system. Back up the vault using your usual Obsidian or filesystem backup method. Quote blocks are note text; settings live in Obsidian's plugin data file. To migrate, restore the notes and the vault's `.obsidian/plugins/caligula/` settings as appropriate, then reinstall the plugin files if they are missing.

## 12. Settings

| Setting | What it controls |
| --- | --- |
| Default visual preset | Style for blocks without `preset` metadata. |
| Quote typography | Inherit theme typography, editorial serif, or monospaced. |
| Default text format | Normal, italic, bold, or bold and italic. |
| Decorative quotation marks | Enables marks in compatible presets. |
| Copy button | Shows or hides the clipboard button on cards. |
| Custom accent color | Hex color override; blank uses the theme color. |
| Language | Automatic (Obsidian), English, or Spanish. |

## 13. Where your data lives

| Data | Location |
| --- | --- |
| Quote, author, source and block overrides | The Markdown note containing the fenced block. |
| Plugin settings | `<vault>/.obsidian/plugins/caligula/data.json`, managed by Obsidian. |
| Copied quote | System clipboard, only after clicking copy. |

## 14. Keyboard shortcuts

| Action | Shortcut |
| --- | --- |
| Insert quote | No default key binding is registered. Assign one to **Insert Aesthetic Quote** in Obsidian's Hotkeys settings. |
| Other Caligula actions | None registered. |

## 15. FAQ

**Can I use a quote block without metadata?** Yes. Put the quote directly inside the fenced block.

**Which code fence should I use?** Use `quote` or `caligula`.

**Can I use Markdown in the quote?** Yes. Obsidian renders the quote body as Markdown.

**Can I change a single card's style?** Yes. Add a valid `preset` metadata line.

**Can a card have no author?** Yes. Author and source are optional.

**Does the copy button copy the card design?** No. It copies plain quote text and available attribution.

**Where are settings stored?** In Obsidian's plugin data for the vault.

**Why is the preview not English?** Set **Language** to **English**; **Automatic** follows Obsidian's current language.

## 16. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Block remains a code block | Plugin disabled, files missing, or unsupported fence name | Enable Caligula, verify the folder files, and use `quote` or `caligula`. |
| Preset is ignored | Typo or unsupported preset value | Use one of the preset names listed in Settings and the developer guide. |
| Copy fails | Clipboard permission or platform restriction | Try again in Obsidian; clipboard access occurs only after clicking the button. |
| Settings preview is blank | Settings view closed before rendering completed | Reopen the settings tab. |
| Language did not change in command palette | Obsidian registered command text at plugin load | Reload the plugin or restart Obsidian. |

## 17. Known limits

There is no image export, quote collection manager, network integration, or independent backup feature. The manifest's plugin-list description is static; only the plugin interface follows the selected language. UI and mobile behavior are not covered by automated tests. Commercial use requires requesting and receiving explicit permission from the rights holder, abismalmx, before use; see the [license](../LICENSE).

## 18. Related documents

- [README](../README.md)
- [Developer guide](developer-guide.en.md)
- [License](../LICENSE)
