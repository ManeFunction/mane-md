# mane-md

Mane MarkDown is Markdown for design documents. I write them as plain text and publish them as a web page, and regular
Markdown is not enough for that, because a design review needs to show things, for example how a screen looks now and how
it should look. So I've added comparison rows of screenshots, screenshots next to text, trees, spoilers, alert sections
and colors, **but** the file is still readable in any editor.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/ManeFunction/mane-md@1/paper.css" />
<script src="https://cdn.jsdelivr.net/gh/ManeFunction/mane-md@1/mane-md.js"></script>
```

Put these two lines into an empty HTML page, write `content.mane.md` next to it, and that's basically all. You get a page
with a table of contents, a lightbox for images, and videos that play while they are on the screen. **There is no build
step**, the browser converts the file every time the page opens.

This is what a comparison row looks like in the file:

```
:::row
Setup | images/staves-setup.png | Two staves are ready to be merged {gold}
Problem | images/staves-problem.png | The staff grows from the bottom {red}
Solution | images/staves-solution.png | Grow staves down from the head {green}
:::
```

## Requirements

- Any static web hosting, because it's just plain JavaScript and CSS.
- A current browser: Chrome, Edge, Firefox, or Safari 16.4 and newer.
- [marked](https://github.com/markedjs/marked), which does the regular Markdown part. You don't have to add it yourself,
  mane-md.js loads it from jsDelivr if the page doesn't have it.

## Installation

1) **jsDelivr (Recommended)**
    - Add the two lines from the top of this page to your HTML page. `@1` always gives you the latest 1.x release, so if
      you want to stay on one version, write it in full, like `@1.0.0`.
    - That's it, the page renders `content.mane.md` from its own folder.
2) **Your own copy**
    - Download `mane-md-vX.Y.Z.zip` from the [GitHub Releases](https://github.com/ManeFunction/mane-md/releases) page,
      or just clone the repository into your site.
    - Put `mane-md.js`, `mane-md-page.js`, `paper.css` and `live-preview.js` into one folder of your site, and link
      only `mane-md.js` and `paper.css` from your page. mane-md.js loads the other two from its own folder.
    - If you deploy the whole repository, it's safe on Apache hosting: its `.htaccess` blocks `.git`, the tests and the
      tools.

## Usage

This is a minimal page:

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
- mane-md.js creates the page layout for you. If you want your own, copy `SHELL_HTML` from mane-md-page.js into the page
  and change it, because mane-md.js doesn't touch the layout of a page that already has an element with `id="content"`.
  Only `#content` is required. The table of contents, the title fields and the footer are filled in if their elements
  exist, and the lightbox is added if the page has none.
- Open the page over HTTP, not as a file, because browsers don't allow loading `content.mane.md` from `file://`. To see
  it locally, run `python3 -m http.server 8080` in the site folder and open `http://localhost:8080`.

A `content.mane.md` file starts with a short header, and everything after it is Markdown:

```
---
title: Awesome Game Name
kicker: Design Review
lede: UX Design Roadmap.
---

## {alert} Disclaimer
I am not affiliated with these guys.

## Some problem
This is a problem, it always happens... {{Actually, not really.}}
```

The whole format (the header fields, every block, colors and alerts) is described in [docs/syntax.md](docs/syntax.md).
And if you prefer to look at a real thing, [example/content.mane.md](example/content.mane.md) uses all of it on one page.

### In scripts

`ManeMD.render(text)` returns `{ meta, html, outline }` and doesn't touch the page. `outline` is a list of the `##` and
`###` headings in page order, as `{ level, id, text, alert, line }`, where `line` is the 0-based source line. It works in
Node too, you only need to put [marked](https://www.npmjs.com/package/marked) on `globalThis.marked`:

```js
globalThis.marked = require("marked");
const { meta, html } = require("./mane-md.js").render(source);
```

If you don't want the page to render on load, add `data-manual` to the script tag and call
`ManeMD.mount({ src: "other.mane.md" })` yourself when you are ready.

## Configuration

`paper.css` is the default look, and it's a newspaper: yellowish paper, big serif headlines and text in as many columns as
fit the width, without any web fonts.

If you only want to change some details, you don't need to edit it. Every color, font and size there is a CSS custom
property in `:root`, so load your own stylesheet after paper.css and override the ones you need:

```css
:root {
  --void: #ffffff;            /* page background */
  --epic: #3a7bd5;            /* accent */
  --column-width: 100vw;      /* one text column; the default is 21rem */
  --font-body: "Inter", sans-serif;
  --color-orange: #ff8a00;    /* enables {orange} in content */
}
```

For a completely different look, use a whole stylesheet of your own instead. The easiest way is to copy paper.css,
because it already has the layout, the blocks and the breakpoints, and change the look from there. There are two styles
like that in the example folder:

- [example/terminal.css](example/terminal.css): a plain terminal with monospace text and TUI-style borders.
- [example/mobile.css](example/mobile.css): a dark game UI with pixel fonts.

You can compare all three on the [example page](example/index.html), there is a switcher at the top.

## Live preview

On `localhost` and `127.0.0.1`, or with `?live` in the address, mane-md.js also loads live-preview.js. It checks the file
every 0.7 seconds, and when you save it, re-renders the page and scrolls to the section you've edited. There is a badge
in the corner while it's on, click it (or press Shift+R) to reload the page.

The preview can also follow your caret in Rider or another JetBrains IDE, but this one needs a small setup:

1) Install the [LivePlugin](https://github.com/dkandalov/live-plugin) plugin in the IDE.
2) Copy [tools/caret-sync/plugin.kts](tools/caret-sync/plugin.kts) into a new LivePlugin plugin and run it. Turn on
   "Run Plugins on IDE Start", or you will have to run it again every time.

After that, the plugin shares the caret line of the open `.md` file at `http://127.0.0.1:63399/caret`, for local pages
only. When the page sees it, the badge says "caret on".

## Notes

- The `:::name` syntax is not my invention, it's the same idea as
  [markdown-it-container](https://github.com/markdown-it/markdown-it-container) and the containers of VitePress and
  MyST. The difference is that Mane MarkDown has its own blocks and doesn't need a build step.
- Blocks can be nested, and each `:::` line closes the innermost open block.

## Author

I'm Ilia Petrov-Komotskii ([Mane Function](https://github.com/ManeFunction)), and I made mane-md for my own design reviews.
If it saves you some time too, you can [support it on GitHub Sponsors](https://github.com/sponsors/ManeFunction).

## Repository info

This repo follows the [Conventional Commits](https://www.conventionalcommits.org/) specification.

[![GitHub release (latest by date)](https://img.shields.io/github/v/release/ManeFunction/mane-md)](https://github.com/ManeFunction/mane-md/releases/latest)
[![GitHub All Releases](https://img.shields.io/github/downloads/ManeFunction/mane-md/total)](https://github.com/ManeFunction/mane-md/releases)
[![GitHub Sponsors](https://img.shields.io/github/sponsors/ManeFunction?label=Sponsor&logo=GitHubSponsors&style=flat)](https://github.com/sponsors/ManeFunction)
