# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.0.0] - NOT-RELEASED-YET
First public release of Mane MarkDown. It was a part of my design review page, and now it lives in its own repository.

### Added
- `mane-md.js`, which renders a `*.mane.md` file into a document page with a table of contents, a lightbox for images and
  autoplaying muted videos. One `<script>` tag is enough, it creates the page layout and loads `marked` itself.
- Blocks: `:::trio` (a comparison row of 1 to 4 screenshots), `:::side` (a screenshot next to text), `:::tree` (a tree
  from a nested list), `:::spoiler` (a collapsed section) and `:::video` (a player with sound and a `{loop}` option).
- Inline syntax: `{{dim text}}`, `{name}` and `{#hex}` colors, and `## {alert} Title` for red alert sections.
- Frontmatter fields: `title`, `kicker`, `lede`, `meta`, `note` and `footer`.
- `paper.css`, the default look. It's a newspaper with yellowish paper, big serif headlines and text in as many columns
  as fit the width. Every color, font and size is a CSS custom property, so you can change any of them.
- Two complete custom themes, `example/terminal.css` (a plain terminal with monospace text and TUI-style borders) and
  `example/mobile.css` (a dark game UI with pixel fonts), and a theme switcher on the example page to compare them.
- Live preview on `localhost`, which re-renders the page on save and keeps the scroll position. With the LivePlugin script
  from `tools/caret-sync` it also follows the caret in Rider and other JetBrains IDEs.
- `ManeMD.render(markdown)`, which returns the HTML without a browser, for Node scripts and tests.
