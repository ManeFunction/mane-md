# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added
- `ManeMD.render()` also returns `outline`: the `##` and `###` headings in page order with their ids and source
  lines. The table of contents and the live preview use it.
- Blocks can be nested, for example a `:::trio` inside a `:::spoiler`: each `:::` line closes the innermost block.

### Changed
- The page code (layout, table of contents, lightbox, videos) moved to `mane-md-page.js`, which `mane-md.js` loads
  from its own folder on `mount()`. Pages still need only the one `<script>` tag; a self-hosted copy needs the new
  file next to `mane-md.js`.
- `example/mane-style-ovrg.css` loads after `mane-md.css` and changes only the look; it is no longer a full copy.
- Headings in Cyrillic and other non-Latin scripts keep their words in their ids instead of `section-N`.

### Fixed
- Spoiler and `:::video` bodies kept their line breaks: wrapped lines, adjacent bold and italic words and code
  blocks were glued together.
- `:::side` broke on a blank line in a code sample or an empty label.
- Headings and images inside `:::side` and `:::video` get ids, figures and the lightbox like the rest of the page.
- Two headings could get the same id, for example `## Section 2` followed by two `## Section`.
- A page with its own layout but no lightbox rendered nothing; only `#content` is required now.
- The live preview missed setext headings and counted headings in `~~~` fences, so it scrolled to the wrong section.
- The empty table of contents showed `${escapeHtml(CONTENT_URL)}` instead of the file name.
- The load error message didn't escape the file name.
- Frontmatter values lost an unmatched trailing quote.
- The live preview kept the lede and meta badge hidden after they were removed and added back.
- Live re-renders and a second `mount()` piled up observers and page controls.
- The caret-sync script refuses requests for another host, so a DNS-rebinding page can't read the caret.

## [1.0.0] - 2026-12-10
First public release of Mane MarkDown, taken out of my design review page into its own repository.

### Added
- `mane-md.js` renders a `*.mane.md` file into a document page with a table of contents, a lightbox for images and
  autoplaying muted videos. One `<script>` tag is enough: it creates the page layout and loads `marked` itself.
- Blocks: `:::trio` (comparison row of 1-4 screenshots), `:::side` (screenshot next to text), `:::tree` (tree from a
  nested list), `:::spoiler` (collapsed section), `:::video` (player with sound, `{loop}` option).
- Inline syntax: `{{dim text}}`, `{name}` and `{#hex}` colors, `## {alert} Title` red alert sections.
- Frontmatter fields `title`, `kicker`, `lede`, `meta`, `note` and `footer`.
- `mane-md.css` with the default look, a plain terminal style: monospace text, flat panels and TUI-style borders.
  Every color, font and size is a CSS custom property.
- `example/mane-style-ovrg.css`, a full custom theme (a dark game UI with pixel fonts), and a theme switcher on the
  example page.
- Live preview on `localhost`: re-renders on save and keeps the scroll position. With the LivePlugin script in
  `tools/caret-sync`, the preview follows the caret in Rider and other JetBrains IDEs.
- `ManeMD.render(markdown)` returns the HTML without a browser, for Node scripts and tests.
