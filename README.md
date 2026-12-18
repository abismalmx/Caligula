<div align="center">

<img src="docs/assets/caligula-logo.png" alt="Caligula logo" width="140" />

# Caligula — aesthetic quote cards for Obsidian

[![Obsidian](https://img.shields.io/badge/Obsidian-plugin-7C3AED)](https://obsidian.md/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6%2B-3178C6)](https://www.typescriptlang.org/)
[![License: PolyForm Noncommercial](https://img.shields.io/badge/License-PolyForm_Noncommercial_1.0.0-blue)](LICENSE)

**Turn Markdown quote blocks into styled cards inside your notes.**  
*Choose a preset, add attribution, and preview the result while you write.*

<p><strong>English</strong> | <a href="README.es.md">Español</a></p>
<p>📖 <strong>User guide:</strong> <a href="docs/user-guide.en.md">English</a> • <a href="docs/user-guide.es.md">Español</a><br>💻 <strong>Developer guide:</strong> <a href="docs/developer-guide.en.md">English</a> • <a href="docs/developer-guide.es.md">Español</a></p>

</div>

## Table of contents

- [Overview](#overview)
- [What makes it different](#what-makes-it-different)
- [Features](#features)
- [Privacy and security](#privacy-and-security)
- [Requirements](#requirements)
- [Install](#install)
- [Build and develop](#build-and-develop)
- [Where your data lives](#where-your-data-lives)
- [Status and known limits](#status-and-known-limits)
- [Documentation](#documentation)
- [License](#license)
- [Acknowledgements](#acknowledgements)

## Overview

Caligula is an Obsidian plugin that renders `quote` and `caligula` fenced code blocks as customizable quote cards. It is written in TypeScript and uses Obsidian's Markdown renderer. Notes and plugin settings remain in the user's vault; the plugin has no backend or account system.

## What makes it different

| Need | Plain Markdown quote | Caligula |
| --- | --- | --- |
| Keep a quote as note text | Yes | Yes, as a fenced block |
| Choose a visual card preset | Theme-dependent | Nine built-in presets |
| Store author and source | Manually in note text | Optional block metadata |
| Preview while composing a new block | No dedicated tool | Insert modal with live preview |

## Features

### Quote cards

- Nine presets: classic, neon, paper, minimal, magazine, parchment, glass, typewriter, and terminal.
- Optional author and source attribution, Markdown quote content, decorative marks, and copy button.
- Per-block preset and text emphasis can override plugin defaults.

### Writing workflow

- Insert a quote using the command or editor context menu.
- Convert a selected passage into a quote and detect a trailing author attribution.
- Preview before inserting and copy rendered card text to the clipboard.

### Appearance and localization

- Choose inherited, serif, or monospaced typography; normal, italic, bold, or bold-italic text.
- Set an optional hex accent color and configure defaults in plugin settings.
- Interface language can follow Obsidian or be set to English or Spanish.

## Privacy and security

The plugin stores settings through Obsidian's plugin data API and renders note content locally through Obsidian. The copy button writes quote text to the system clipboard after a user click. The source contains no network client, analytics, account flow, or remote service integration. Obsidian itself and installed dependencies have their own behavior and policies.

## Requirements

| Target | Requirement |
| --- | --- |
| Obsidian | 1.8.0 or newer (`manifest.json`) |
| Desktop or mobile | `isDesktopOnly` is false; both are intended by the manifest, but mobile-specific behavior has not been separately documented or verified here. |
| Build from source | Node.js with npm; TypeScript and esbuild are package development dependencies. |

## Install

### Install a packaged plugin

Download `main.js`, `manifest.json`, and `styles.css` from a release (when a release is available) into `<vault>/.obsidian/plugins/caligula/`. In Obsidian, open **Settings → Community plugins**, refresh if needed, and enable **Caligula**. This repository currently provides source and a built `main.js`; no release page is asserted here.

### Build from source

1. Clone or download this repository.
2. Run `npm install`.
3. Run `npm run build`.
4. Copy `main.js`, `manifest.json`, and `styles.css` into `<vault>/.obsidian/plugins/caligula/` and enable the plugin.

To update, replace those three files with the new version and reload Obsidian. Back up the vault before replacing files if you keep local modifications.

## Build and develop

| Command | Purpose |
| --- | --- |
| `npm install` | Install development dependencies. |
| `npm run dev` | Watch and rebuild `main.js` during development. |
| `npm run build` | Type-check and create a minified production `main.js`. |
| `npm run typecheck` | Run the TypeScript checker. |
| `npm test` | Run parser tests with Node's test runner. |

The production bundle externalizes Obsidian and editor modules that Obsidian provides at runtime. `styles.css` is maintained separately and copied alongside the bundle.

## Where your data lives

| Location | Contents |
| --- | --- |
| `<vault>/.obsidian/plugins/caligula/data.json` | Obsidian-managed plugin settings, including language and appearance defaults. |
| Markdown notes in the vault | Quote block text and metadata written by the user. |
| System clipboard | Only receives quote text when the copy button is clicked. |

## Status and known limits

Version `1.0.2` is specified by `manifest.json` and `package.json`. Parser tests and build scripts are present. The plugin has no automated UI or mobile integration tests. Presets are selected from a fixed list; block metadata keys are `author`, `source`, `preset`, and `emphasis`. The manifest description is static and cannot switch language with Obsidian; the plugin interface itself supports automatic, English, and Spanish.

## Documentation

| Document | English | Español |
| --- | --- | --- |
| User guide | [User guide](docs/user-guide.en.md) | [Guía de usuario](docs/user-guide.es.md) |
| Developer guide | [Developer guide](docs/developer-guide.en.md) | [Guía para desarrolladores](docs/developer-guide.es.md) |

## License

PolyForm Noncommercial License 1.0.0. It permits noncommercial use, modification, and distribution under its terms. **Before any commercial use, you must request and receive explicit permission from the rights holder, abismalmx.** See [LICENSE](LICENSE). This is a source-available, noncommercial license, not an OSI-approved open-source license.

## Acknowledgements

- [Obsidian](https://obsidian.md/) and its plugin API.
- [esbuild](https://esbuild.github.io/) for bundling.
- [TypeScript](https://www.typescriptlang.org/) for type checking and source language.
