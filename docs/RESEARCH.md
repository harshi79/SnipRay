# Phase 1 — Product Research & Feature Inventory

Research target: the current reference code-screenshot web app (studied live at its public site plus
its publicly published application source, purely as a *functional* reference). No source code,
assets, palettes, names or copy were reused — everything in this repository is an independent
implementation.

---

## 1. What the product is

A single-page, client-side web tool that turns a snippet of source code into a polished, shareable
raster image: syntax-highlighted code rendered inside a macOS-style window card, placed on a
coloured/gradient canvas with padding, exported as a PNG.

### Problem it solves
Raw code pasted into Twitter/X, Telegram, Discord, slides or blog posts is unreadable, loses
highlighting and formatting, and looks unbranded. OS screenshots of an editor include chrome,
personal themes, inconsistent cropping and low resolution. The product produces a *consistent,
high-DPI, attractive* code image in seconds without design tooling.

### Why people use it
- Zero setup, no account, instant result.
- Looks better than editor screenshots; consistent visual language across a series of posts.
- Shareable state in the URL, so a snippet can be re-opened and tweaked.
- High pixel-ratio export → crisp on retina/social CDNs.

### Who uses it
Developers and DevRel posting on social media, technical writers, educators/course authors,
open-source maintainers writing READMEs and release notes, engineers preparing slide decks and
documentation.

---

## 2. Complete user journey (observed)

1. Land on the site. A **pre-filled sample snippet** is already in the editor and rendered in the
   preview — no empty state to stare at.
2. Click the code (the sample is auto-selected on first focus so typing replaces it wholesale).
3. Paste or type code. Highlighting and preview update on every keystroke.
4. Language is **auto-detected**; the language dropdown shows e.g. `Swift (auto)`. Picking a
   language manually pins it and stops detection.
5. Adjust presentation: theme, background on/off, dark/light, line numbers, padding, window title.
6. Optionally drag the frame edge handles to set a fixed window width.
7. Click **Export** (or a dropdown item) → PNG downloads. Alternatives: copy PNG to clipboard,
   save SVG, copy shareable URL.

---

## 3. Interface structure (observed)

- **Page**: dark, near-black full-viewport app; content vertically centred; footer links.
- **Header**: left-aligned small ghost button opening a *Keyboard Shortcuts* dialog; a lightweight
  nav (About / Format Code / Export Image).
- **Canvas area**: centred; the exportable node is the *frame* only.
  - Outer frame = padded gradient background (padding 16/32/64/128px, animated with a ~200ms
    transition).
  - Inner window: ~18px radius, 1px translucent hairline border, large multi-layer soft drop
    shadow, background colour derived from the theme + dark/light mode.
  - Window header: 24px tall grid `60px 1fr 60px`, three 14px traffic-light dots (9px gap) on the
    left, centred editable filename (12px / 500 weight / 0.32px tracking, placeholder
    `Untitled-1`).
  - Code area: monospace, ~14px, generous line-height, optional line-number gutter, ~16px padding.
  - Frame min-width 520px, max-width 920px; the whole frame is scaled to 0.6 below 768px so the
    layout never overflows on mobile.
- **Toolbar**: a single floating rounded panel below the canvas, dark translucent, holding labelled
  control groups in a row: Theme, Background, Dark mode, Line numbers, Padding, Language, and a
  split Export button (primary action + chevron opening a menu).
- **Flash message**: transient pill with icon + text ("Exporting PNG", "PNG copied to clipboard!").

Typography: UI in a geometric sans at 11–13px, labels in a muted grey uppercase-ish小 caps style;
code in a monospace webfont (JetBrains Mono style default, several alternatives available).

Interaction feedback: hover states on every control, active state on the selected padding value,
switch-style toggles with sliding knob, dropdown menus with radio-item ticks, keyboard shortcut
hints rendered as `⌘`+`S` key caps inside the export menu.

---

## 4. Feature inventory

For each: what / why / activation / state / preview effect / export effect / default / edge cases.

### 4.1 Code editor
- **What**: multiline plain-text editor with live syntax highlighting behind a transparent textarea.
- **Why**: users paste arbitrary code and need instant WYSIWYG.
- **Activation**: click the code area, or press `F`.
- **State**: `code` string (mirrored into the URL hash, base64).
- **Preview**: is the preview — the editor *is* the exported surface.
- **Export**: exported verbatim, including selection-free rendering.
- **Default**: a random built-in sample snippet; first focus selects all so typing replaces it.
- **Edge cases**: Tab/Shift+Tab indent & dedent (2 spaces, works on multi-line selections);
  Enter preserves indentation and adds a level after `{`, `[`, `:`, `>`; `}` de-indents the current
  line; Escape blurs; empty code must still render a valid (minimum-height) window; very long lines
  extend the frame up to a max width then wrap/scroll; tabs in pasted code; unicode/emoji.

### 4.2 Language selection + auto-detection
- **What**: ~60 languages; automatic detection from the code contents.
- **Why**: users shouldn't have to say what they pasted.
- **Activation**: dropdown; label shows `<Name> (auto)` while detection is active.
- **State**: `userLanguage | null` + `detectedLanguage`. Choosing a language sets `userLanguage`
  (pinned, written to URL); an "Auto-detect" item returns to `null`.
- **Preview/Export**: changes tokenisation only.
- **Default**: auto.
- **Edge cases**: ambiguous/short snippets (fall back to plaintext); unsupported grammar; grammar
  loads asynchronously → needs a loading state that doesn't blank the preview.

### 4.3 Themes
- **What**: a defined set of named syntax themes; each carries a gradient background pair and a
  light + dark syntax palette (some also pin a font and force line numbers).
- **Why**: visual variety and matching a post's aesthetic.
- **Activation**: dropdown/popover with colour swatches.
- **State**: `theme` id (URL + localStorage in the reference).
- **Preview/Export**: background gradient, window surface colour, all token colours.
- **Default**: the reference defaults to one specific theme.
- **Edge cases**: themes with only a dark palette; theme change must not reload the grammar.

### 4.4 Background toggle
- **What**: show/hide the gradient background.
- **Why**: export a transparent-background window to drop onto a custom canvas.
- **Activation**: switch.
- **State**: `background: boolean` (URL).
- **Preview**: hidden → a checkerboard is displayed *behind* the frame to indicate transparency;
  the checkerboard is a preview affordance and must NOT be exported.
- **Export**: transparent PNG, padding preserved.
- **Default**: on.

### 4.5 Dark mode (window appearance)
- **What**: switches the code window and syntax palette between the theme's light and dark variants.
- **Activation**: switch. **State**: `darkMode: boolean` (URL). **Default**: on.
- **Edge case**: themes that only ship a dark palette ignore/disable the control.

### 4.6 Line numbers
- **What**: gutter with 1-based line numbers.
- **Activation**: switch. **State**: `lineNumbers: boolean` (URL).
- **Default**: off (some themes force it on).
- **Edge cases**: gutter width must grow past 99/999 lines without shifting the code.

### 4.7 Padding
- **What**: distance between the background edge and the window: **16 / 32 / 64 / 128**.
- **Activation**: segmented control. **State**: `padding` (URL). **Default**: 64.
- **Preview/Export**: changes the exported image dimensions; transitions smoothly.

### 4.8 Window title
- **What**: centred editable filename in the window header; placeholder `Untitled-1`.
- **State**: `title` (URL). **Default**: empty → placeholder rendered.
- **Export**: the placeholder is exported when empty; long titles must ellipsize, not push the dots.

### 4.9 Window width / resize
- **What**: drag handles on the frame's left/right edges set an explicit width; otherwise the frame
  auto-sizes to content between min 520px and max 920px.
- **State**: `width: number | null` (URL). **Default**: auto.
- **Edge case**: double-click/reset returns to auto; width must clamp to the min/max.

### 4.10 Font
- **What**: a small set of monospace webfonts for the code.
- **State**: `font` (URL). **Default**: the first font (JetBrains-Mono-like), or the theme's pinned font.

### 4.11 Export
- **What**: Save PNG (primary), Save SVG, Copy image to clipboard, Copy shareable URL; plus an
  export **size** submenu at **2× / 4× / 6×** pixel ratio.
- **Activation**: primary button, chevron menu, or shortcuts.
- **State**: `exportSize` persisted locally; file name derived from the window title (spaces→dashes)
  with a fallback.
- **Guarantee**: only the frame node is captured — toolbars, handles, checkerboard, focus rings and
  text selection never appear in the output.
- **Edge cases**: clipboard image write is unsupported in some browsers → hide that item; webfonts
  must be embedded or the export renders with fallback glyphs; very large snippets × 6× can hit
  canvas limits.

### 4.12 Keyboard interactions
`⌘/Ctrl+S` save PNG · `⌘/Ctrl+⇧+S` save SVG · `⌘/Ctrl+C` copy image (when focus isn't in a text
field) · `⌘/Ctrl+⇧+C` copy URL · `⌘/Ctrl+K` toggle export menu · `F` focus editor · `Esc` blur.
A dialog documents them.

### 4.13 URL / share state
Every setting plus base64-encoded code lives in the location **hash**, so a link fully restores a
composition. Reading happens on mount (client only) to avoid hydration mismatches.

### 4.14 Responsive behaviour
Below the desktop breakpoint the frame is scaled down and the toolbar reflows into a scrollable /
stacked panel. The workflow, controls and export output are identical; only layout adapts. Export
dimensions are independent of viewport because the capture uses the frame's own layout size.

### 4.15 States
- **Loading**: highlighter/grammar bootstrap → plain (unhighlighted) code is shown rather than a
  blank frame; a subtle indicator appears in the language control.
- **Empty**: empty code still renders a window with min height.
- **Error**: export failures surface as a flash message rather than a silent no-op.

---

## 5. What we deliberately do NOT copy

Names, logos, partner-branded frames, marketing copy, colour palettes, CSS and component code.
Our themes, gradients, sample snippets, layout implementation and identity ("Snapline") are original.
