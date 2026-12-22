# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.0.0] - NOT-RELEASED-YET
First public release of Mane MarkDown, taken out of my design review page into its own repository.

### Added
- `mane-md.js` renders a `*.mane.md` file into a document page with a table of contents, a lightbox for images and
  autoplaying muted videos. One `<script>` tag is enough: it creates the page layout and loads `marked` itself.
- Blocks: `:::trio` (comparison row of 1-4 screenshots), `:::side` (screenshot next to text), `:::tree` (tree from a
  nested list), `:::spoiler` (collapsed section), `:::video` (player with sound, `{loop}` option).
- Inline syntax: `{{dim text}}`, `{name}` and `{#hex}` colors, `## {alert} Title` red alert sections.
- Frontmatter fields `title`, `kicker`, `lede`, `meta`, `note` and `footer`.
- `paper.css` with the default look, a newspaper: yellowish paper, big serif headlines and text in as many columns as
  fit the width. Every color, font and size is a CSS custom property.
- Two full custom themes, `example/terminal.css` (a plain terminal with monospace text and TUI-style borders) and
  `example/mobile.css` (a dark game UI with pixel fonts), and a theme switcher on the example page.
- Live preview on `localhost`: re-renders on save and keeps the scroll position. With the LivePlugin script in
  `tools/caret-sync`, the preview follows the caret in Rider and other JetBrains IDEs.
- `ManeMD.render(markdown)` returns the HTML without a browser, for Node scripts and tests.
