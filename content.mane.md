---
title: Mane MarkDown
kicker: Tool homepage
lede: Markdown for design documents. You write a plain text file, and the browser turns it into a page like this one.
meta: Free and open source · MIT license
note: See everything it can do on the [examples page](example/index.html).
footer: Rendered with **Mane MarkDown**, of course. Made by [Mane Function](https://github.com/ManeFunction).
---

## What is it?

I write design documents as plain text and publish them as web pages, and regular Markdown is not enough for that,
because a design review needs to show things, for example how a screen looks now and how it should look. So I've added
comparison rows of screenshots, screenshots next to text, trees, spoilers, alert sections and colors, **but** the file is
still readable in any editor.

You also get a table of contents, a lightbox for images, and videos that play while they are on the screen. **There is no
build step**, the browser converts the file every time the page opens.

This page is made with it too, and here is [its source](https://github.com/ManeFunction/mane-md/blob/main/content.mane.md).

---

## Quick start

You need any static web hosting and two files in one folder:

:::tree
- my-review
  - index.html {gold}
  - content.mane.md {green}
:::

1) Create `index.html`, this is the whole page:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My review</title>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/ManeFunction/mane-md@1/paper.css" />
  </head>
  <body>
    <script src="https://cdn.jsdelivr.net/gh/ManeFunction/mane-md@1/mane-md.js"></script>
  </body>
</html>
```

2) Put `content.mane.md` next to it. It starts with a short header, and everything after it is Markdown:

```
---
title: Awesome Game Name
kicker: Design Review
lede: UX Design Roadmap.
---

## Some problem
This is a problem, it always happens... {{Actually, not really.}}
```

3) To see it locally, run this in the same folder and open `http://localhost:8080`:

```
python3 -m http.server 8080
```

While you are on `localhost`, the page also re-renders every time you save the file, and scrolls to the section you've edited.

### {alert} Don't open it as a file

A double click on `index.html` will not work, because browsers don't allow loading `content.mane.md` from `file://`. Open
the page over HTTP, as in step 3.

### Your own copy

:::spoiler If you don't want to depend on a CDN
- Download `mane-md-vX.Y.Z.zip` from the [GitHub Releases](https://github.com/ManeFunction/mane-md/releases) page, or
  just clone the repository into your site.
- Put `mane-md.js`, `mane-md-page.js`, `paper.css` and `live-preview.js` into one folder of your site.
- Link only `mane-md.js` and `paper.css` from your page, the other two are loaded from the same folder.

The only thing that still comes from jsDelivr is [marked](https://github.com/markedjs/marked), which does the regular
Markdown part. If you want to host it too, add it to the page before `mane-md.js`.
:::

---

## A few features

This is not the full list, just the ones I would show first.

### Comparison row

This is the block I would start with. Every screenshot is one line, and you can put up to four of them in a row:

```
:::row
Setup | example/images/setup.svg | How it all starts {gold}
Problem | example/images/problem.svg | What is wrong with it {red}
Solution | example/images/solution.svg | How it should work {green}
:::
```

And this is what you get. Click on any image to open it in the lightbox:

:::row
Setup | example/images/setup.svg | How it all starts {gold}
Problem | example/images/problem.svg | What is wrong with it {red}
Solution | example/images/solution.svg | How it should work {green}
:::

### Screenshot next to text

A tall phone screenshot takes a lot of space on its own, so `:::side` puts the text next to it:

```
:::side
Now | example/images/phone.svg {red}

Regular **Markdown** goes here{{, with dimmed remarks like this one}}, for example to describe:
- what the player sees
- what is wrong with it
- how to fix it
:::
```

:::side
Now | example/images/phone.svg {red}

Regular **Markdown** goes here{{, with dimmed remarks like this one}}, for example to describe:
- what the player sees
- what is wrong with it
- how to fix it
:::

### And you've already seen

- The file tree in [Quick start](#quick-start) is a `:::tree`, which is just a nested list in the source.
- The red section after it is a regular heading with `{alert}` in front.
- The collapsed part is a `:::spoiler`.

---

## All the examples

The [examples page](example/index.html) goes through every feature one by one, first the source and then the result.

It's also the place to see different styles in action. There is a switcher at the top, and it changes the look of **the
same document**, without touching a single line in it:

- [Paper](example/index.html?theme=paper): the default one, a newspaper. You are looking at it right now.
- [Terminal](example/index.html?theme=terminal): a plain terminal with monospace text and TUI-style borders.
- [Mobile](example/index.html?theme=mobile): a dark game UI with pixel fonts.

A style is just a CSS file, so you can write your own, or load a few overrides after `paper.css` if you only want to
change some colors and fonts.

---

## Links

- [Full syntax](https://github.com/ManeFunction/mane-md/blob/main/docs/syntax.md): every block, header field and color.
- [README](https://github.com/ManeFunction/mane-md#readme): configuration, usage in scripts and live preview in JetBrains
  IDEs.
- [Issues](https://github.com/ManeFunction/mane-md/issues), if something doesn't work.
- [GitHub Sponsors](https://github.com/sponsors/ManeFunction), if it saves you some time and you want to support it.
