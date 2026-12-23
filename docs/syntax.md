# Mane MarkDown syntax

A `*.mane.md` file is a regular Markdown document with some extra formatting. The extra syntax is short, so even without
Mane MarkDown you can open the file in any editor and read it as usual.

If you prefer to learn from examples, [example/content.mane.md](../example/content.mane.md) uses every feature on one page.

## Frontmatter

This is the header of the document: `key: value` lines between two `---` lines at the very top of the file. It's
optional, and so is every field. Each field takes one line, and quotes around the value are dropped.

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
| `title` | page heading, sidebar title and browser tab. Without it, the page's `<title>` is used. |
| `kicker` | small caps line above the sidebar title |
| `lede` | intro paragraph under the heading |
| `meta` | badge above the heading |
| `note` | note under the table of contents, inline Markdown works here |
| `footer` | page footer, inline Markdown works here too |

## Headings

- `#` headings are not shown, because the page already takes its heading from `title`.
- `##` and `###` headings go to the table of contents and get an `id`, so you can link to them (`## Who am I?` becomes
  `#who-am-i`).
- `####` and lower are just plain headings: no `id`, and they are not in the table of contents.

### Alert sections

If a section is really important, add `{alert}` at the start of its heading (any level from `##` down), and the whole
section will turn red:

```
## {alert} Disclaimer
I am not affiliated with these guys.
```

An alert goes on until the next heading of the same or a higher level, or a `---` line. So a `####` alert ends at the next
`####`, `###` or `##`.

## Dim text

Put a side remark in double braces, and it will be dimmed: `Please wait{{, unless not :)}}`. It works in regular text and
in the Markdown inside blocks (`:::side`, `:::spoiler` and `:::video` bodies, `:::tree` items), **but** not across lines
and not in `:::row` lines.

## Images and videos

The usual `![alt](path "title")` gives you a figure with a caption, taken from the title (or from the alt text, if there
is no title). Click on it to open the lightbox.

There is no special syntax for looping videos, just use a path that ends in `.mp4`, `.webm`, `.ogg` or `.mov`, and you
will get a muted looping video instead of an image. It plays only while it's on the screen, and you can click on it to
pause. If you need sound, use [`:::video`](#video-video-with-sound).

## Blocks

A block starts with a `:::name` line and ends with a `:::` line. You can put blocks inside other blocks, for example
a `:::row` in a `:::spoiler`, and each `:::` line closes the innermost open one.

If your block shows up as plain text, it means that it was never closed or its first line doesn't fit the format.

### `:::row`: comparison row

You can put from one to four screenshots in a row. Every item is one line, `Label | path | description`, and the
description is optional.

```
:::row
Setup | images/feature-setup.png | This is the feature {gold}
Problem | images/feature-problem.png | It works badly {red}
Solution | images/feature-solution.png | Make it good {green}
:::
```

Items have no color by default, so if you need one, add a [color](#colors) at the end of the line. Videos work here too.

### `:::side`: screenshot next to text

This one is for tall screenshots (from a phone, basically). The first line is `Label | path`, and everything after it is
regular Markdown.

```
:::side
Problem | images/hub.png {red}

This is a screenshot with:
- something
- menus
- content
:::
```

The screenshot goes on the left by default. If you want it on the right, add `{right}` to the opening line (`{left}` works
too, it's just the default). On narrow screens the screenshot is always above the text.

```
:::side {right}
Solution | images/hub.png {green}

And now the text comes first.
:::
```

### `:::tree`: tree

Takes a nested list and draws it as a tree, from top to bottom. Indent children by two spaces. If an item needs a color,
put it at the end.

```
:::tree
- Main menu
  - Play {green}
    - Campaign
  - Shop {#ffaaff}
:::
```

### `:::spoiler`: collapsed section

Hides its content until somebody clicks on it. Write the title on the opening line or on the first line inside, or it
will be just "Details".

```
:::spoiler Full list of items
- ...
:::
```

### `:::video`: video with sound

A player with controls and sound, and it never starts by itself. The first line is `Title | path`, and the rest is
a description, which is optional. Add `{loop}` to the opening line if you want the video to start again when it ends.

```
:::video {loop}
Main theme | videos/theme.mp4

The music switches when the boss appears.
:::
```

## Colors

You can add `{name}` or `{#hex}` at the end of a `:::row` line, the first `:::side` line or a `:::tree` item.

- `{#hex}` is used as is: `#rgb`, `#rgba`, `#rrggbb` or `#rrggbbaa`.
- `{name}` takes the CSS custom property `--color-name`. `paper.css` already has `red`, `green`, `gold`, `cyan` and
  `purple`, and if that's not enough, add your own in your stylesheet:

  ```css
  :root { --color-orange: #ff8a00; }
  ```

  An unknown name is ignored, but you will see a warning in the browser console.

## Code

Nothing inside `inline code` or fenced code blocks is processed, so you can write about Mane MarkDown in Mane
MarkDown, and `` `:::row` `` stays as typed.
