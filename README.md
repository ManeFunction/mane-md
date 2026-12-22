# mane-md

Mane MarkDown: Markdown for design documents that I write as plain text and publish as a web page. It adds
comparison rows of screenshots, screenshots next to text, trees, spoilers, alert sections and colors, and stays
readable in any editor.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/ManeFunction/mane-md@1/paper.css" />
<script src="https://cdn.jsdelivr.net/gh/ManeFunction/mane-md@1/mane-md.js"></script>
```

Put these two lines into an empty HTML page and write `content.mane.md` next to it. The page shows the document with a
table of contents, a lightbox for images and videos that play while on screen. **There is no build step**: the browser
converts the file each time the page opens.

```
:::trio
Setup | images/staves-setup.png | Two staves are ready to be merged
Problem | images/staves-problem.png | The staff grows from the bottom
Solution | images/staves-solution.png | Grow staves down from the head
:::
```

## Requirements

- Any static web hosting: the files are plain JavaScript and CSS.
- A current browser: Chrome, Edge, Firefox, or Safari 16.4 and newer.
- [marked](https://github.com/markedjs/marked) converts the Markdown. mane-md.js loads it from jsDelivr if the page
  doesn't include it.

## Installation

1) **jsDelivr (Recommended)**
    - Add the two lines from the top of this page to your HTML page. `@1` follows the latest 1.x release; write a full
      version, such as `@1.0.0`, to stay on one.
    - That's it: the page renders `content.mane.md` from its own folder.
2) **Your own copy**
    - Download `mane-md-vX.Y.Z.zip` from the [GitHub Releases](https://github.com/ManeFunction/mane-md/releases) page,
      or clone the repository into your site.
    - Put `mane-md.js`, `mane-md-page.js`, `paper.css` and `live-preview.js` into one folder of your site and link
      `mane-md.js` and `paper.css` from your page. mane-md.js loads the other two from its own folder.
    - Deploying the whole repository is safe on Apache hosting: its `.htaccess` blocks `.git`, the tests and the
      tools.

## Usage

A minimal page:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My review</title>
    <link rel="stylesheet" href="/mane-md/paper.css" />
  </head>
  <body>
    <script src="/mane-md/mane-md.js" data-src="content.mane.md"></script>
  </body>
</html>
```

- `data-src` is the file to show, relative to the page. Without it, mane-md.js loads `content.mane.md`.
- mane-md.js creates the page layout. For your own layout, copy `SHELL_HTML` from mane-md-page.js into the page and change
  it: mane-md.js keeps the layout of a page that already has an element with `id="content"`. Only `#content` is
  required; the table of contents, the title fields and the footer are filled in when their elements exist, and the
  lightbox is added when the page has none.
- Open the page over HTTP, not as a file: browsers block loading `content.mane.md` from `file://`. Locally, run
  `python3 -m http.server 8080` in the site folder and open `http://localhost:8080`.

A `content.mane.md` file starts with a short header, then Markdown:

```
---
title: Awesome Game Name
kicker: Design Review
lede: UX Design Roadmap.
---

## {alert} Disclaimer
I am not affiliated with this guys.

## Some problem
This is a problem, it happened always... {{Actually, not really.}}.
```

[docs/syntax.md](docs/syntax.md) describes the whole format: the header fields, every block, colors and alerts.
[example/content.mane.md](example/content.mane.md) uses all of it on one page.

### In scripts

`ManeMD.render(text)` returns `{ meta, html, outline }` without touching the page. `outline` lists the `##` and
`###` headings in page order as `{ level, id, text, alert, line }`, where `line` is the 0-based source line. It works in Node too, with
[marked](https://www.npmjs.com/package/marked) on `globalThis.marked`:

```js
globalThis.marked = require("marked");
const { meta, html } = require("./mane-md.js").render(source);
```

Add `data-manual` to the script tag to stop it from rendering on load, then call
`ManeMD.mount({ src: "other.mane.md" })` yourself.

## Configuration

`paper.css` gives a newspaper look: yellowish paper, big serif headlines and text in as many columns as fit the
width, with no web fonts. For a different look, use a whole stylesheet of your own instead of it: copy paper.css, which
holds the layout, the blocks and the breakpoints, and change the look. The example folder has two such styles:

- [example/terminal.css](example/terminal.css): a plain terminal with monospace text and TUI-style borders.
- [example/mobile.css](example/mobile.css): a dark game UI with pixel fonts.

The switcher at the top of the [example page](example/index.html) swaps all three.

Every color, font and size in paper.css is a CSS custom property in `:root`. To change the look, load your own
stylesheet after paper.css and override the ones you need:

```css
:root {
  --void: #ffffff;            /* page background */
  --epic: #3a7bd5;            /* accent */
  --column-width: 100vw;      /* one text column; the default is 21rem */
  --font-body: "Inter", sans-serif;
  --color-orange: #ff8a00;    /* enables {orange} in content */
}
```

## Live preview

On `localhost` and `127.0.0.1`, or with `?live` in the address, mane-md.js also loads live-preview.js. It checks
the file every 0.7 seconds, re-renders it on change and scrolls to the edited section. A badge in the corner shows that
it's on; click it, or press Shift+R, to reload.

The preview can also follow the caret in Rider or another JetBrains IDE:

- Install the [LivePlugin](https://github.com/dkandalov/live-plugin) plugin in the IDE.
- Copy [tools/caret-sync/plugin.kts](tools/caret-sync/plugin.kts) into a new LivePlugin plugin and run it. Turn on
  "Run Plugins on IDE Start" to keep it running.
- The plugin shares the caret line of the open `.md` file at `http://127.0.0.1:63399/caret`, for local pages
  only. The badge says "caret on" when the page sees it.

## Notes

- The `:::name` block syntax is the same idea as
  [markdown-it-container](https://github.com/markdown-it/markdown-it-container) and the containers of VitePress and
  MyST. Mane MarkDown has its own blocks and needs no build step.
- Blocks can be nested: each `:::` line closes the innermost open block.
- The default look is a newspaper; example/terminal.css and example/mobile.css are whole styles to use in its
  place. Change any of them with [CSS properties](#configuration).

## Author

mane-md is made by Ilia Petrov-Komotskii ([Mane Function](https://github.com/ManeFunction)). If it saves you time, you can [support it on GitHub Sponsors](https://github.com/sponsors/ManeFunction).

## Repository info

This repo follows the [Conventional Commits](https://www.conventionalcommits.org/) specification.

[![GitHub release (latest by date)](https://img.shields.io/github/v/release/ManeFunction/mane-md)](https://github.com/ManeFunction/mane-md/releases/latest)
[![GitHub All Releases](https://img.shields.io/github/downloads/ManeFunction/mane-md/total)](https://github.com/ManeFunction/mane-md/releases)
[![GitHub Sponsors](https://img.shields.io/github/sponsors/ManeFunction?label=Sponsor&logo=GitHubSponsors&style=flat)](https://github.com/sponsors/ManeFunction)
