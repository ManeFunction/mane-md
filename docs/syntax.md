# Mane MarkDown syntax

A `*.mane.md` file is an `*.md` document, that can contain custom formatting. Without Mane MarkDown it still reads as plain Markdown: the extra syntax is short and stays readable in any editor.

[example/content.mane.md](../example/content.mane.md) uses every feature on one page.

## Frontmatter

Optional `key: value` lines between two `---` lines at the very top of the file. One line per field; quotes around the
value are dropped.

```
---
title: Amazing Game Name
kicker: Design Review
lede: UX Design Roadmap.
meta: Design review · based on v1.35
note: by Mane Function
footer: Built with **Mane MarkDown**.
---
```

| Field | Where it shows |
|---|---|
| `title` | page heading, sidebar title and browser tab. Without it: the page's `<title>`. |
| `kicker` | small caps line above the sidebar title |
| `lede` | intro paragraph under the heading |
| `meta` | badge above the heading |
| `note` | note under the table of contents; inline Markdown works |
| `footer` | page footer; inline Markdown works |

## Headings

- `#` headings are not shown: the page heading comes from `title`.
- `##` and `###` headings go to the table of contents and get an `id` for links (`## Who am I?` → `#who-am-i`).
- `####` and lower are plain headings.

### Alert sections

`{alert}` at the start of a `##` or `###` heading turns the section red:

```
## {alert} Disclaimer
I am not affiliated with this guys.
```

A `##` alert runs to the next `##` heading or `---` line. A `###` alert also ends at the next `###` heading.

## Dim text

Double braces dim a remark: `Please wait{{, unless not :)}}`. They work in text and in the Markdown inside
blocks (`:::side`, `:::spoiler`, `:::video` bodies, `:::tree` items), but not across lines and not in `:::trio`
lines.

## Images and videos

`![alt](path "title")` makes a figure with a caption (the title, else the alt text) that opens in a lightbox.
A path that ends in `.mp4`, `.webm`, `.ogg` or `.mov` makes a muted looping video instead: it plays while on screen,
and a click pauses it.

## Blocks

A block starts with a line `:::name` and ends with a line `:::`. Blocks can be nested, for example a `:::trio`
inside a `:::spoiler`: each `:::` line closes the innermost open block. A block that is never closed, or whose
first line doesn't fit, stays as plain text.

### `:::trio`: comparison row

One to four screenshots in a row. One line per item: `Label | path | description`; the description is optional.

```
:::trio
Setup | images/feature-setup.png | This is the feature
Problem | images/feature-problem.png | It works bad
Solution | images/feature-solution.png | Make it good
:::
```

Labels color themselves: one that starts with *setup, before, context, start* is gold; *now, current, today, problem,
bad* (or contains *now*) is red; *should, goal, better, ideal, fixed, good, solution* (or contains *should*) is green. Add
a [color](#colors) at the end of the line to choose one yourself. Videos work here too.

### `:::side`: screenshot next to text

For tall (phone) screenshots. The first line is `Label | path`, the rest is Markdown.

```
:::side
Problem | images/hub.png {red}

This is a screenshot with:
- something
- menues
- content
:::
```

### `:::tree`: tree

A nested list drawn as a tree, top to bottom. Indent children by two spaces. A color goes at the end of an item.

```
:::tree
- Main menu
  - Play {green}
    - Campaign
  - Shop {#ffaaff}
:::
```

### `:::spoiler`: collapsed section

Collapsed until clicked. The title goes on the opening line, or on the first line inside; without one it is
"Details".

```
:::spoiler Full list of items
- ...
:::
```

### `:::video`: video with sound

A player with controls and sound, which doesn't start by itself. The first line is `Title | path`; the rest is an
optional description. `{loop}` on the opening line replays it when it ends.

```
:::video {loop}
Main theme | videos/theme.mp4

The music switches when the boss appears.
:::
```

## Colors

`{name}` or `{#hex}` at the end of a `:::trio` line, the first `:::side` line or a `:::tree` item.

- `{#hex}` is used as is: `#rgb`, `#rgba`, `#rrggbb` or `#rrggbbaa`.
- `{name}` uses the CSS custom property `--color-name`. `mane-md.css` declares `red`, `green`, `gold`, `cyan` and
  `purple`; declare your own in your stylesheet:

  ```css
  :root { --color-orange: #ff8a00; }
  ```

  An unknown name is ignored, with a warning in the browser console.

## Code

Nothing inside `inline code` or fenced code blocks is processed, so you can write about Mane MarkDown in Mane
MarkDown: `` `:::trio` `` stays as typed.
