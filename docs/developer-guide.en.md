# Developer guide

**How to read this guide:** sections 1–7 cover architecture and the Obsidian host; sections 8–13 map to concrete subsystems or state why a subsystem is absent; sections 14–20 cover security, releases, tests, licensing, contribution, and diagnosis. Paths are relative to this repository.

## Table of contents

1. [Orientation](#1-orientation) · 2. [Stack and repository](#2-stack-and-repository-anatomy) · 3. [Build and test](#3-build-run-and-test) · 4. [Runtime topology](#4-runtime-topology) · 5. [Service layer](#5-backend-and-service-layer) · 6. [Data model](#6-data-model) · 7. [Interface architecture](#7-primary-interface-architecture) · 8. [Markdown integration](#8-core-engine-integration) · 9. [Insertion workflow](#9-secondary-workflow-subsystem) · 10. [Integrations](#10-integrations) · 11. [Network internals](#11-networked-subsystem-internals) · 12. [Maintenance](#12-background-or-maintenance-subsystem) · 13. [Alternative runtime](#13-alternative-runtime) · 14. [Security](#14-security-model) · 15. [Platform specifics](#15-platform-specifics) · 16. [Release](#16-release-pipeline) · 17. [Tests](#17-tests) · 18. [Licensing](#18-licensing-and-notices) · 19. [Contributing](#19-contributing) · 20. [Troubleshooting](#20-troubleshooting)

## 1. Orientation

Caligula is an Obsidian TypeScript plugin. Obsidian owns the process, editor, Markdown rendering, settings storage, and lifecycle; Caligula parses quote metadata, builds DOM cards, and provides settings and insertion UI. There is no standalone server. The design keeps quote content in Markdown and delegates Markdown rendering to the host.

## 2. Stack and repository anatomy

| Path | Ownership |
| --- | --- |
| `src/main.ts` | Plugin lifecycle, commands, editor menu, code block processors, settings validation. |
| `src/parser.ts` | Quote block parsing, serialization, selection attribution. |
| `src/renderer.ts` | Card DOM, Markdown rendering, clipboard action. |
| `src/modal.ts` | Quote insertion modal and preview. |
| `src/settings.ts` | Settings tab and settings preview. |
| `src/i18n.ts` | English/Spanish UI strings and automatic language resolution. |
| `src/types.ts` | Settings, quote data, preset and style types. |
| `src/assets/logo.png` | Settings tab logo imported into the bundle. |
| `styles.css` | Card, modal, and settings presentation. |
| `esbuild.config.mjs` | Development watch and production bundle configuration. |
| `manifest.json` | Obsidian plugin identity, minimum version, entry and description. |
| `tests/parser.test.ts` | Parser and serializer tests. |

Stack: TypeScript, Obsidian API, esbuild. `package.json` declares development dependencies and commands; Obsidian is externalized from the runtime bundle.

## 3. Build, run and test

Prerequisites are Node.js and npm. There is no server port.

| Command | Effect |
| --- | --- |
| `npm install` | Installs development tools and Obsidian type definitions. |
| `npm run dev` | Starts esbuild watch mode, writing `main.js`. |
| `npm run build` | Runs TypeScript checking and writes a minified production `main.js`. |
| `npm run typecheck` | Runs `tsc --noEmit`. |
| `npm test` | Runs `tests/parser.test.ts` using Node's test runner and type stripping. |

For local runtime testing, copy `main.js`, `manifest.json`, and `styles.css` to a test vault's `.obsidian/plugins/caligula/` directory and reload the plugin. There is no dedicated test harness or dev middleware.

## 4. Runtime topology

```text
Obsidian process
├── CaligulaPlugin (src/main.ts)
│   ├── quote/caligula block processors ── parseQuoteBlock ── renderQuoteCard
│   ├── editor command/context menu ── QuoteInsertModal ── formatQuoteBlock
│   └── PluginSettingTab ── renderQuoteCard preview
├── Obsidian MarkdownRenderer, Component lifecycle, settings data API
└── System clipboard (write only after user clicks the card button)
```

All components execute in Obsidian's plugin process. There is no IPC channel to a separate backend.

## 5. Backend and service layer

There is no backend service layer or HTTP API. The host API surface used in source includes plugin lifecycle and registration, editor commands and events, Markdown code block processing, Markdown rendering, settings persistence through `loadData`/`saveData`, modal and settings UI primitives, icons, and notices. Errors are handled locally: invalid settings are reset to defaults on load; invalid color input is not saved; clipboard failure displays a `Notice`.

## 6. Data model

`QuoteBlockData` contains required `quote` text and optional `author`, `source`, `preset`, and `emphasis`. Supported presets and styles are constants in `src/types.ts`. The serialized fenced format uses `author:`, `source:`, `preset:`, `emphasis:`, then `---`, then quote text. `CaligulaSettings` holds defaults, toggles, accent color, and `language` (`auto`, `en`, or `es`). There is no schema migration sequence; `loadSettings` merges stored fields with defaults and validates enum/color values.

When extending it, keep parser validation, formatting, settings defaults, and UI choices aligned. Unknown metadata keys are ignored; malformed or missing values should not crash rendering.

## 7. Primary interface architecture

There is no routed frontend. `src/main.ts` registers Obsidian-managed surfaces. `src/settings.ts` builds settings via `Setting`; `src/modal.ts` builds the insertion dialog; `src/renderer.ts` creates card elements. `src/i18n.ts` resolves Obsidian's locale for `auto`, defaulting to English unless locale starts with `es`. `styles.css` scopes classes with the `caligula-` prefix and relies on Obsidian theme variables where practical.

## 8. Core engine integration

Obsidian's `MarkdownRenderer.render` handles quote body Markdown and links using the note source path and a render component. `MarkdownRenderChild` ties code-block rendering to Obsidian's component lifecycle. Caligula does not fork or patch the Markdown engine; it wraps rendered content in a `figure`, `blockquote`, and optional attribution.

## 9. Secondary workflow subsystem

The insertion workflow captures editor selection/cursor, optionally extracts a trailing attribution, and opens `QuoteInsertModal`. The modal tracks quote, author, source, preset, and emphasis; its preview is re-rendered after input with an 80 ms debounce. On submit, `formatQuoteBlock` serializes content and the editor replaces the selection or inserts at the cursor. Empty quote input is rejected with a notice.

## 10. Integrations

| Integration | Trigger and data |
| --- | --- |
| Obsidian Markdown renderer | Every card render; receives quote Markdown, source path, and component. |
| Obsidian settings API | Plugin load/save; stores plugin settings in the vault. |
| System clipboard | User clicks copy; receives plain quote plus available author/source. |
| Obsidian locale API | UI string resolution and automatic language setting. |

No external network endpoint or credentials are present in source.

## 11. Networked subsystem internals

Not applicable: this plugin has no networked subsystem, accounts, remote API, key derivation, or synchronization pipeline.

## 12. Background or maintenance subsystem

Not applicable: there are no scheduled tasks, indexing jobs, retention policies, merge logic, or backup process.

## 13. Alternative runtime

There is no browser preview, CLI mode, or standalone runtime. The settings preview and modal preview are components inside the same Obsidian process and use the host Markdown renderer.

## 14. Security model

The source handles user-authored Markdown and uses Obsidian's renderer rather than interpolating quote text into HTML. Clipboard writes require a button click. Settings are loaded from Obsidian plugin data and enum/color fields are validated. There are no credentials, network clients, permissions manifest, or signing config. Trust boundaries include note content and the Obsidian host; the plugin does not claim to sanitize or isolate malicious vault content beyond host rendering behavior.

Relevant configuration: `manifest.json` declares minimum Obsidian version and desktop restriction; `esbuild.config.mjs` externalizes host-provided modules; `package.json` lists build-time dependencies. Keep local vaults, secrets, and signing material out of commits.

## 15. Platform specifics

The manifest sets `isDesktopOnly` to `false`. The implementation uses Obsidian's cross-platform APIs and browser clipboard interface; this repository has no native bridge, platform permissions, package signing, or mobile signing keys. Runtime behavior should be checked on each target Obsidian platform before making platform-specific support claims.

## 16. Release pipeline

1. Update `version` in `manifest.json` and `package.json` together; update the root package versions in `package-lock.json` if changing package metadata.
2. Run `npm run typecheck`, `npm test`, and `npm run build`.
3. Package `main.js`, `manifest.json`, and `styles.css` together. The build writes `main.js` at the repository root.
4. Publish the package through the chosen distribution channel; no CI or release automation is defined in this repository.

The generated bundle is reproducible output; the source of truth is `src/` plus `styles.css` and build configuration.

## 17. Tests

| Layer | What it covers | Not covered |
| --- | --- | --- |
| Node parser tests (`tests/parser.test.ts`) | Parsing, serialization round trip, invalid metadata, selection author extraction. | DOM, Obsidian lifecycle, locale, clipboard, visual appearance. |
| TypeScript check | Static type consistency for `src/**/*.ts`. | Runtime behavior. |
| Production build | Bundle generation and external module configuration. | Installation or UI behavior in Obsidian. |

Add parser cases alongside `tests/parser.test.ts`; integration coverage would require an Obsidian test environment not currently configured.

## 18. Licensing and notices

The prepared copy uses PolyForm Noncommercial 1.0.0, replacing the original package metadata's MIT declaration. Preserve `LICENSE` and its required notice when redistributing. **Before any commercial use, request and receive explicit permission from the rights holder, abismalmx.** The Obsidian API and npm development tools are separate dependencies and are not relicensed by this project license.

## 19. Contributing

Work on a focused branch and describe user-visible behavior changes, especially changes to quote syntax or settings compatibility. Before proposing a change, run `npm run typecheck`, `npm test`, and `npm run build`. Do not commit vault data, `.obsidian` state, credentials, private keys, generated source maps, or personal test notes. Update both languages when changing UI strings and both manuals when user workflows change.

## 20. Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| Build cannot resolve Obsidian | Development dependencies are not installed | Run `npm install`; keep Obsidian external in esbuild. |
| `main.js` is ignored locally | Root `.gitignore` excludes build output | In the curated repo, include the distributable deliberately; do not remove the source build rule without considering project policy. |
| Plugin loads but styles are missing | `styles.css` was not copied to the vault plugin folder | Copy it beside `main.js` and `manifest.json`. |
| Locale labels appear stale | Obsidian registered the command label at plugin load | Reload the plugin after changing the language. |
| Clipboard action rejects | Host/platform clipboard API unavailable | Keep the rejection notice and verify in the target Obsidian environment. |
