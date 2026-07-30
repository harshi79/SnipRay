# Snapline

**Snapline turns any code snippet into a polished, shareable image.** Paste code, pick a look,
export a high-resolution PNG. Everything runs in your browser — no account, no upload, no backend.

---

## Overview

### The problem

Code is hard to share visually. Pasting it into a social post or a chat strips the highlighting and
mangles the indentation. Screenshotting your editor drags along tabs, sidebars, personal colour
schemes and a random crop, and the result is usually too low-resolution to read once a platform has
re-compressed it.

### The solution

Snapline renders your snippet inside a clean code window on a designed background and rasterises
exactly that — nothing else — at up to 6× pixel density. The output is consistent, legible and
looks the same every time, which makes it ideal for a series of posts, a tutorial, or a README.

### Who it is for

Developers sharing snippets on X, Telegram, Discord or Mastodon; technical writers and educators;
open-source maintainers illustrating release notes; engineers preparing slides and documentation.

### Design principles

- **Instant.** The preview updates on every keystroke; there is no render button.
- **Honest.** What you see is what gets exported, to the pixel.
- **Private.** No network requests carry your code. There is no server-side component.
- **Focused.** It makes code images. Nothing else.

---

## Features

| Feature | Summary |
| --- | --- |
| Live code editor | Real multi-line editing with syntax highlighting rendered underneath the caret |
| Smart indentation | Tab / Shift+Tab indent and outdent, Enter preserves indentation, `}` outdents |
| 52 languages | Grammar-accurate highlighting via Shiki, loaded on demand |
| Auto-detection | The language is inferred from the code and shown as e.g. `Rust (auto)` |
| 12 syntax themes | Each with a matched background gradient and full light + dark palettes |
| Light / dark window | Switches the window surface and the whole token palette |
| Background toggle | Turn the gradient off to export a transparent PNG |
| 4 padding steps | 16 / 32 / 64 / 128 px around the window |
| Line numbers | Optional gutter that widens automatically past 99 and 999 lines |
| Editable window title | Centred filename in the window header, also used as the export file name |
| Resizable window | Drag either edge to pin an explicit width, or leave it auto-sizing |
| 5 code fonts + 6 sizes | JetBrains Mono, Fira Code, IBM Plex Mono, Source Code Pro, Space Mono at 12–20 px |
| PNG export | 2× / 4× / 6× pixel ratio, transparent when the background is off |
| SVG export | Vector output for embedding in design tools |
| Copy image | Writes a PNG straight to the clipboard (where the browser allows it) |
| Shareable links | The full composition lives in the URL hash and restores on open |
| Keyboard shortcuts | Save, copy and focus actions, documented in an in-app dialog |
| Responsive | The same workflow and identical export output from 320 px upwards |

---

## How It Works

1. **Open the app.** A sample snippet is already loaded so there is nothing to stare at.
2. **Enter your code.** Clicking the sample selects it, so typing or pasting replaces it entirely.
   The preview re-highlights as you type.
3. **Let it detect the language**, or pin one from the searchable dropdown.
4. **Style it.** Theme, background on/off, light/dark, padding, line numbers, font and size.
   Every change is applied to the preview immediately.
5. **Name the window** by clicking the title in the window header. This also names the exported file.
6. **Resize** by dragging either edge of the frame if you want a specific width.
7. **Export.** The primary button saves a PNG; the chevron opens SVG, copy-image, copy-link and the
   resolution setting.

---

## Editor

The editor is a transparent `<textarea>` layered exactly on top of the highlighted output. You keep
native text editing — selection, undo, IME, spellcheck-off, autofill-off, mobile keyboards — while
seeing coloured tokens. The two layers share identical typography variables
(`--code-font-family`, `--code-font-size`, `--code-line-height`) so glyphs line up precisely.

Editing behaviour:

| Key | Behaviour |
| --- | --- |
| `Tab` | Insert two spaces, or indent every line of the selection |
| `Shift` + `Tab` | Outdent the current line or the whole selection |
| `Enter` | New line, preserving the current indentation; adds a level after `{ [ ( : >` |
| `}` | Outdents a whitespace-only line before inserting the brace |
| `Esc` | Leave the editor |
| `E` | Focus the editor from anywhere on the page |

Handled correctly: empty input (the window keeps a minimum height), blank lines, tabs and mixed
indentation in pasted code, very long lines (they wrap rather than clip), large snippets of several
hundred lines, and non-ASCII content including emoji and CJK characters.

### Syntax highlighting

Highlighting uses **Shiki** with TextMate grammars — the same engine class as VS Code — so tokens
are genuinely parsed rather than regex-guessed.

Shiki normally bakes colours into inline styles, which would mean re-tokenising on every theme
change. Snapline instead registers **one** theme whose colours are CSS custom properties
(`--sl-token-keyword` and friends). Changing a Snapline theme rewrites those variables, so a theme
switch is a pure CSS repaint: no re-parse, no flash, no async work.

Grammars are loaded lazily, one language at a time. While a grammar is in flight the previous
markup stays on screen, so the preview never blanks out. Out-of-order responses are discarded.

---

## Languages

52 languages are available:

Bash · C · C# · C++ · Clojure · CSS · Dart · Diff · Docker · Elixir · Erlang · Go · GraphQL ·
Haskell · HCL · HTML · Java · JavaScript · JSON · JSX · Julia · Kotlin · LaTeX · Lisp · Lua ·
Markdown · MATLAB · Nix · Objective-C · OCaml · Perl · PHP · Plain Text · PowerShell · Prisma ·
Python · R · Ruby · Rust · Scala · SCSS · Solidity · SQL · Svelte · Swift · TOML · TSX ·
TypeScript · Vue · XML · YAML · Zig

**Selection.** Open the Language dropdown and search by name. Choosing a language *pins* it: the
label drops the `(auto)` suffix and detection stops. Selecting **Auto-detect** returns to automatic
mode.

**Detection.** Automatic detection is the default and runs 250 ms after you stop typing, in three
stages:

1. A strict `JSON.parse` for anything starting with `{` or `[`.
2. High-signal signature patterns (`^FROM ` → Docker, `diff --git` → Diff, `System.out.print` →
   Java, `^package ` → Go, and so on). These run in a deliberate order so that, for example,
   Python's walrus `:=` is not mistaken for Go's short assignment.
3. Statistical detection through highlight.js, restricted to the supported grammars, and only
   accepted above a relevance threshold.

Snippets shorter than 12 characters, or anything nothing matched confidently, fall back to Plain
Text rather than guessing wildly. Detection never overrides a pinned language.

---

## Themes

Twelve themes: **Aurora** (default), Citrus, Glacier, Moss, Ember, Graphite, Midnight, Sandstone,
Bubblegum, Harbor, Orchid and Paper.

A theme is a self-contained bundle of:

- a two-stop background gradient,
- a **light** palette and a **dark** palette, each defining 15 token roles (foreground, comment,
  keyword, string, number, constant, function, parameter, property, punctuation, operator, type,
  tag) plus the window surface colour,
- a swatch shown in the picker.

Both palettes are hand-tuned, so the **Dark** toggle is a genuine light/dark theme pair rather than
an inverted filter. Themes are defined in `lib/themes.ts`; adding one is a single object literal.
All colours are original to this project.

---

## Backgrounds

The background is the theme's gradient, painted on the padded frame around the code window.

The **Background** switch turns it off. The preview then shows a checkerboard so you can see the
transparency, and the export becomes a **true transparent RGBA PNG** — padding preserved, no
checkerboard baked in. The checkerboard is a preview affordance only and is excluded from every
export. This is the mode to use when you want to drop the window onto your own canvas or a slide.

---

## Padding

Four steps: **16 / 32 / 64 / 128 px** (default **64**). Padding is applied uniformly on all four
sides of the code window and animates over 200 ms.

Padding is part of the exported node, so it directly determines the final image dimensions:
`exported width = (window width + 2 × padding) × scale`. Larger padding gives more breathing room
on a social timeline; 16 keeps the image tight for inline documentation.

---

## Line Numbers

Off by default. When enabled, a right-aligned gutter is added inside the window, coloured to match
the window appearance rather than the token palette so it stays quietly in the background.

The gutter width is derived from the line count (`max(2, digits)` characters), so it grows
automatically at 100 and 1000 lines without shifting the code horizontally. Numbers are rendered
with tabular figures so they never jitter, and they are excluded from text selection.

---

## Window

The code window reproduces a familiar desktop-app frame:

- **Traffic lights** — three 11 px dots in the header.
- **Title** — click to edit; empty shows the placeholder `untitled`, which is what gets exported.
  Long titles ellipsize instead of pushing the dots out of place. The title also becomes the export
  file name (spaces → dashes, unsafe characters stripped, falling back to `snapline`).
- **Surface** — the theme's surface colour for the current appearance.
- **Corners and shadow** — 14 px radius with a layered drop shadow and a hairline border, tuned
  separately for light and dark windows.
- **Width** — auto-sized to the longest line, clamped between 420 px and 1000 px. Drag either edge
  handle to pin an explicit width; arrow keys nudge by 10 px (50 px with Shift). Double-click a
  handle, press Backspace on it, or use the *Reset width* link to return to auto.

---

## Export

Export rasterises **only the frame node** through `html-to-image`. Controls, resize handles, the
transparency checkerboard, the editing textarea and the title input all carry a
`data-export-ignore` attribute and are filtered out, so nothing from the UI can leak into the
image. The visible text is real DOM text, not the input, so what you see is what is captured.

Available actions:

| Action | Shortcut | Result |
| --- | --- | --- |
| Save PNG | `⌘/Ctrl` + `S` | Downloads `<title>.png` |
| Save SVG | `⌘/Ctrl` + `⇧` + `S` | Downloads `<title>.svg` |
| Copy image | `⌘/Ctrl` + `⇧` + `C` | PNG onto the clipboard |
| Copy link | `⌘/Ctrl` + `⇧` + `L` | Shareable URL onto the clipboard |

**Resolution** is selectable at 2× / 4× / 6× (default 4×) and is remembered in `localStorage`. At
4×, a typical 700 × 400 CSS frame exports at 2800 × 1600 — sharp on retina displays and resilient
to the re-compression Telegram, Discord, X, GitHub and blog CDNs apply.

Every capture runs twice: a throwaway 1× pass warms the font and image cache, then the real pass
runs. This avoids the well-known Chromium issue where the first `html-to-image` call renders with
fallback fonts. Progress and results appear as a toast; failures report an error instead of
silently doing nothing.

Copy-image is hidden automatically in browsers without `ClipboardItem` support (notably Firefox).

---

## Responsive Design

The workflow is identical at every size — the same controls, the same canvas, the same export.

**Desktop (≥ 1024 px).** Canvas centred, single-row toolbar with every control labelled and
visible, edge resize handles active.

**Tablet and mobile.** The toolbar stays a single sticky panel but its control row scrolls
horizontally, so nothing is hidden or clipped; the export button stays pinned on the right. Labels
inside controls collapse to icons and swatches as space tightens. Resize handles are hidden on
touch (auto width is used instead). Dropdowns render in a portal and flip above or below their
trigger to stay inside the viewport.

**Export parity.** When the frame is wider than the viewport it is scaled down with a CSS
`transform` only — its layout size is untouched. A phone and a desktop therefore produce
**byte-identical export dimensions** from the same composition. This is verified: the same snippet
exports at 2656 × 1120 on both a 1440 px desktop and a 390 px phone.

No horizontal overflow occurs at 320, 390, 430, 768 or 1024 px.

---

## Tech Stack

| Technology | Role |
| --- | --- |
| **Next.js 15** (App Router) | Application framework, static rendering, build pipeline |
| **React 19** | UI runtime |
| **TypeScript 5.7** (strict) | Type safety across state, themes and the export pipeline |
| **Tailwind CSS 4** | Utility styling and design tokens via `@theme` |
| **Shiki 3** | TextMate-grammar syntax highlighting with a CSS-variables theme |
| **highlight.js 11** | Statistical language auto-detection only |
| **html-to-image 1.11** | DOM → PNG / SVG rasterisation |
| **lucide-react** | Icon set |
| **Fontsource** | Self-hosted Inter and five monospace families |

No database, no authentication, no API routes, no analytics, no external services.

---

## Project Structure

```
app/
  layout.tsx              Root layout, metadata, font and global CSS imports
  page.tsx                Composes the providers around the application
  globals.css             Tailwind theme tokens, code typography, editor overlay styles
components/
  snapline-app.tsx        Top-level composition: header, canvas, toolbar, shortcuts, toasts
  app-header.tsx          Wordmark, Clear and Shortcuts actions
  wordmark.tsx            Text logo
  shortcuts-dialog.tsx    Keyboard shortcut reference
  canvas/
    screenshot-canvas.tsx The exported node: background, padding, scaling
    code-window.tsx       Window chrome, surface, shadow, layout
    window-title.tsx      Editable, export-safe window title
    resize-handle.tsx     Edge handles for explicit window width
  editor/
    code-editor.tsx       Textarea + highlight overlay, indentation logic, gutter
  toolbar/
    toolbar.tsx           Control layout and responsive behaviour
    control-group.tsx     Labelled control wrapper
    theme-control.tsx     Theme picker
    language-control.tsx  Searchable language picker with auto-detect
    typography-control.tsx Font family and size
    export-button.tsx     Split export button and its menu
  ui/
    button.tsx  switch.tsx  popover.tsx  menu-item.tsx
    segmented-control.tsx   toast-viewport.tsx
hooks/
  use-editor-state.tsx    Composition state, URL-hash sync, sample seeding
  use-highlighted-code.ts Async highlighting with stale-response guarding
  use-detected-language.ts Debounced auto-detection
  use-content-width.ts    Off-screen measurement for auto window width
  use-fit-scale.ts        Viewport-fit scaling for small screens
  use-export.ts           Export actions, resolution, toasts, persistence
  use-hotkeys.ts          Keyboard shortcut binding
  use-toast.tsx           Transient status messages
lib/
  themes.ts               Theme definitions and gradients
  languages.ts            Language catalogue and detection aliases
  detect-language.ts      Detection strategy
  shiki.ts                Highlighter lifecycle, CSS-variable theme, palette mapping
  fonts.ts                Font catalogue and sizes
  samples.ts              Seed snippets
  url-state.ts            Hash serialisation, defaults, option constants
  export-image.ts         Capture, download, clipboard and file-name helpers
  utils.ts                Small shared helpers
types/
  index.ts                Shared domain types
public/
  icon.svg                Favicon
docs/
  RESEARCH.md             Product research and feature inventory behind this build
```

---

## Local Development

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

Additional scripts:

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # next lint
```

---

## Production Build

```bash
npm run build
npm start
```

`npm start` serves the optimised build on port 3000.

---

## Vercel Deployment

Snapline is a stock Next.js App Router project with no environment variables and no server
dependencies, so it deploys as-is.

**From the dashboard**

1. Push this repository to GitHub, GitLab or Bitbucket.
2. In Vercel choose **Add New → Project** and import the repository.
3. Accept the detected defaults — Framework: Next.js, Build: `npm run build`, Install:
   `npm install`, Output: `.next`.
4. Click **Deploy**.

**From the CLI**

```bash
npm i -g vercel
vercel        # preview deployment
vercel --prod # production deployment
```

No environment variables, secrets, database or storage configuration is required.

---

## Architecture

### Editor state

A single `EditorState` object holds the entire composition: code, language, theme, appearance,
background, padding, line numbers, title, font, font size and width. It lives in one React context
(`hooks/use-editor-state.tsx`) exposing a narrow API — `update(key, value)`, `setCode`, `reset`,
`shareUrl` — so state transitions stay predictable and traceable.

State is restored from the URL hash *after* mount, never during SSR, which keeps the server and
first client render identical and rules out hydration mismatches. When there is no hash, a sample
snippet is seeded instead. Writes back to the hash are debounced by 300 ms and use
`history.replaceState`, so typing does not fill the browser history.

### Preview rendering

The preview is not a copy of the editor — it *is* the editor. `ScreenshotCanvas` renders the padded
frame; inside it `CodeWindow` renders the chrome and `CodeEditor` renders the highlight layer with
the transparent textarea on top. There is only one source of truth on screen, which is why the
export can never drift from the preview.

### Syntax highlighting

`lib/shiki.ts` owns a lazily created singleton highlighter and a `Set` of already-loaded grammars.
It registers a single CSS-variables theme extended with extra scopes (numbers, properties, types,
tags, operators) that the stock variables theme does not separate. `paletteToCssVariables` maps a
Snapline palette onto those variables; the window sets them inline, so theme and appearance changes
are pure CSS. `useHighlightedCode` keeps the previous markup visible during grammar loads and
ignores responses that arrive out of order.

### Settings

Every option is a typed constant with an explicit default (`lib/url-state.ts`, `lib/fonts.ts`,
`lib/themes.ts`). Serialisation writes only non-default values, keeping shared URLs short.
Deserialisation validates every value against its catalogue and silently ignores anything unknown,
so a malformed or outdated link degrades to defaults instead of crashing.

### Export pipeline

```
frame DOM node
  → filter out [data-export-ignore] elements
  → warm-up pass at 1× (populates the font/image cache)
  → real pass at the selected pixel ratio
  → data URL / Blob
  → download, or ClipboardItem write
```

The canvas background is left undefined so transparency survives, and the capture is explicitly
sized from the node's own `offsetWidth`/`offsetHeight` — not the viewport — which is what makes
desktop and mobile output identical.

### Component architecture

Components are small and single-purpose, split by role: `canvas/` renders what gets exported,
`editor/` handles text input, `toolbar/` handles controls, `ui/` holds generic primitives (button,
switch, popover, menu item, segmented control, toast). Logic that would bloat a component lives in
a hook instead, so no component exceeds a couple of hundred lines and every piece is independently
testable.

---

## Configuration

| Constant | File | Default | Notes |
| --- | --- | --- | --- |
| `THEMES` | `lib/themes.ts` | 12 themes | Add an object to add a theme |
| `DEFAULT_THEME_ID` | `lib/themes.ts` | `aurora` | |
| `DEFAULT_APPEARANCE` | `lib/themes.ts` | `dark` | |
| `LANGUAGES` | `lib/languages.ts` | 52 entries | `id` must be a Shiki grammar name |
| `SIGNATURES` | `lib/detect-language.ts` | — | Ordered detection patterns |
| `MIN_CHARS_FOR_DETECTION` | `lib/detect-language.ts` | 12 | Below this, Plain Text |
| `PADDING_OPTIONS` | `lib/url-state.ts` | 16/32/64/128 | |
| `DEFAULT_PADDING` | `lib/url-state.ts` | 64 | |
| `EXPORT_SCALES` | `lib/url-state.ts` | 2/4/6 | |
| `DEFAULT_EXPORT_SCALE` | `lib/url-state.ts` | 4 | Persisted per browser |
| `MIN_WINDOW_WIDTH` / `MAX_WINDOW_WIDTH` | `lib/url-state.ts` | 420 / 1000 | Auto-width clamp |
| `FONTS` / `FONT_SIZES` | `lib/fonts.ts` | 5 fonts, 12–20 px | |
| `SAMPLES` | `lib/samples.ts` | 4 snippets | Seeded on a fresh session |
| `LINE_HEIGHT_RATIO` | `components/canvas/code-window.tsx` | 1.65 | Multiplied by font size |

Design tokens (surface colours, borders, accent) are Tailwind `@theme` variables in
`app/globals.css`.

---

## Browser Support

Requires a modern evergreen browser with ES2022, CSS custom properties, `ResizeObserver` and
`Intl`. Verified on current Chrome/Chromium and Edge; Firefox and Safari 16.4+ are supported.

Feature notes:

- **Copy image** needs the async Clipboard API with `ClipboardItem`. Where it is unavailable
  (Firefox) the menu item is hidden automatically; Save PNG still works everywhere.
- **Export resolution** is stored in `localStorage`; with storage blocked the app still works, the
  choice simply is not remembered.
- JavaScript is required — the app is a client-side editor.

---

## Known Limitations

- **SVG export embeds a foreignObject.** It reproduces the image faithfully in browsers but some
  vector editors rasterise or mis-render foreignObject content. PNG is the reliable format for
  sharing; SVG is a convenience.
- **Very large exports can fail.** A several-hundred-line snippet at 6× can exceed a browser's
  maximum canvas dimensions. The failure is reported as a toast; dropping to 4× or 2× resolves it.
- **Detection is heuristic.** Short or idiomatically ambiguous snippets (a few lines that are valid
  in several C-family languages) may resolve to the wrong grammar or to Plain Text. Pinning the
  language always wins.
- **Long lines wrap rather than scroll.** Once the window reaches its maximum width, long lines
  soft-wrap so nothing is clipped from the export. Wrapped rows shift the line-number alignment for
  those lines.
- **Fixed line-height.** The line-height ratio is a constant rather than a user control, to keep
  the option set focused.
- **URL length.** Very large snippets produce long share links which some chat clients truncate;
  there is no link shortener because that would require a backend.
- **First export is slightly slower.** The warm-up pass that guarantees correct fonts costs a few
  hundred milliseconds on the first capture of a session.
