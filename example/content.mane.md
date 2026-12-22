---
title: Mane MarkDown example
kicker: Example
lede: Every feature of the format, one section each. Every section shows the source you write in a .mane.md file, then the result as it renders on the page.
meta: Mane MarkDown · example page
note: Each `##` section is one feature. Jump between them here.
footer: Rendered with [Mane MarkDown](https://github.com/ManeFunction/mane-md).
---

## Frontmatter

Optional `key: value` main header lines between two `---` lines at the very top of the file.

#### Source

```
---
title: Mane MarkDown example
kicker: Example
lede: Every feature of the format, one section each. Every section shows the source you write in a .mane.md file, then the result as it renders on the page.
meta: Mane MarkDown · example page
note: Each `##` section is one feature. Jump between them here.
footer: Rendered with [Mane MarkDown](https://github.com/ManeFunction/mane-md).
---
```

#### Result

The frontmatter renders once per page, so this is the header of this very page: `title` is the page heading and the
sidebar title, `kicker` is the small line above the sidebar title, `lede` is the intro under the heading, `meta` is
the badge above it, `note` sits under the table of contents and `footer` is at the bottom of the page.

---

## Headings and contents

`#` headings are hidden: the page heading comes from `title`. `##` and `###` headings go to the table of contents and
get an `id` for links. `####` and lower are plain headings.

#### Source

```
### A subsection
Shows up in the table of contents under its `##` section.

#### A plain heading
Stays out of the table of contents.
```

#### Result

### A subsection
Shows up in the table of contents under its `##` section.

#### A plain heading
Stays out of the table of contents.

---

## Plain Markdown

Everything from GitHub-flavored Markdown works.

#### Source

```
**Bold**, *italic*, `code` and [links](https://github.com/ManeFunction/mane-md).

| Block | What it shows |
|---|---|
| `:::trio` | 1–4 screenshots in a row |
| `:::side` | a tall screenshot next to text |

- lists
  - nested lists
1. numbered lists
```

#### Result

**Bold**, *italic*, `code` and [links](https://github.com/ManeFunction/mane-md).

| Block | What it shows |
|---|---|
| `:::trio` | 1–4 screenshots in a row |
| `:::side` | a tall screenshot next to text |

- lists
  - nested lists
1. numbered lists

---

## Dim text

Double braces dim a side remark. They work in text and inside blocks, but not across lines.

#### Source

```
Please wait{{, unless you are in a hurry}}.
```

#### Result

Please wait{{, unless you are in a hurry}}.

---

## Images

`![alt](path "title")` makes a figure with a caption (the title, else the alt text). Click it to open the lightbox.

#### Source

```
![A plain image gets a caption and opens in a lightbox](images/setup.svg)
```

#### Result

![A plain image gets a caption and opens in a lightbox](images/setup.svg)

---

## Looping videos

The same image syntax with a `.mp4`, `.webm`, `.ogg` or `.mov` path makes a muted looping video. It plays while on
screen; a click pauses it.

#### Source

```
![A muted video that loops](videos/demo.mp4)
```

#### Result

![A muted video that loops](videos/demo.mp4)

---

## Comparison row

`:::trio` puts one to four screenshots in a row, one line per item: `Label | path | description`. Labels that start
with Setup, Problem or Solution (and similar words) get gold, red and green.

#### Source

```
:::trio
Setup | images/setup.svg | How the scene starts
Problem | images/problem.svg | What goes wrong now
Solution | images/solution.svg | How it should work
:::
```

#### Result

:::trio
Setup | images/setup.svg | How the scene starts
Problem | images/problem.svg | What goes wrong now
Solution | images/solution.svg | How it should work
:::

---

## Side shot

`:::side` puts a tall (phone) screenshot next to text. The first line is `Label | path`, the rest is Markdown.

#### Source

```
:::side
Now | images/phone.svg

The text next to a tall screenshot can hold **Markdown**, lists and {{dim}} remarks:
- what the player sees
- what they have to do
:::
```

#### Result

:::side
Now | images/phone.svg

The text next to a tall screenshot can hold **Markdown**, lists and {{dim}} remarks:
- what the player sees
- what they have to do
:::

---

## Tree

`:::tree` draws a nested list as a tree, top to bottom. Indent children by two spaces.

#### Source

```
:::tree
- Main menu
  - Play
    - Campaign
    - Arena
  - Shop
  - Settings
:::
```

#### Result

:::tree
- Main menu
  - Play
    - Campaign
    - Arena
  - Shop
  - Settings
:::

---

## Spoiler

`:::spoiler` is collapsed until clicked. The title goes on the opening line; without one it is "Details".

#### Source

```
:::spoiler Long details, collapsed by default
The inside is ordinary Markdown:
- **lists**, tables and `code`
- images and {{dim}} remarks
:::
```

#### Result

:::spoiler Long details, collapsed by default
The inside is ordinary Markdown:
- **lists**, tables and `code`
- images and {{dim}} remarks
:::

---

## Video with sound

`:::video` makes a player with controls and sound that doesn't start by itself. The first line is `Title | path`, the
rest is an optional description. `{loop}` on the opening line replays it when it ends.

#### Source

```
:::video {loop}
Test signal | videos/demo.mp4

A short clip with a tone. Press play to hear it.
:::
```

#### Result

:::video {loop}
Test signal | videos/demo.mp4

A short clip with a tone. Press play to hear it.
:::

---

## Colors

`{name}` or `{#hex}` at the end of a `:::trio` line, the first `:::side` line or a `:::tree` item sets its color.
`paper.css` declares `red`, `green`, `gold`, `cyan` and `purple`; add your own as `--color-name` in your stylesheet.

#### Source

```
:::trio
Old menu | images/problem.svg | Three taps {purple}
New menu | images/solution.svg | One tap {#b04a12}
:::

:::tree
- Main menu
  - Play {green}
  - Shop {gold}
  - Events {cyan}
  - Delete save {red}
:::
```

#### Result

:::trio
Old menu | images/problem.svg | Three taps {purple}
New menu | images/solution.svg | One tap {#b04a12}
:::

:::tree
- Main menu
  - Play {green}
  - Shop {gold}
  - Events {cyan}
  - Delete save {red}
:::

---

## Nested blocks

Blocks can go inside other blocks: each `:::` line closes the innermost open block.

#### Source

```
:::spoiler Before and after
:::trio
Before | images/setup.svg | The old flow
Fixed | images/solution.svg | The new flow
:::
:::
```

#### Result

:::spoiler Before and after
:::trio
Before | images/setup.svg | The old flow
Fixed | images/solution.svg | The new flow
:::
:::

---

## Code stays literal

Nothing inside inline code or fenced code blocks is processed, so you can write about Mane MarkDown in Mane MarkDown.
This whole page relies on it.

#### Source

````
Inline: `{{not dimmed}}` and `:::trio`.

```
:::tree
- stays as typed
:::
```
````

#### Result

Inline: `{{not dimmed}}` and `:::trio`.

```
:::tree
- stays as typed
:::
```

---

## Alert sections

`{alert}` at the start of a `##` or `###` heading turns the section red. A `##` alert runs to the next `##` heading
or a `---` line; a `###` alert also ends at the next `###` heading.

#### Source

```
### {alert} Small alert
This section is red.

### Back to normal
This section is not.
```

#### Result

### {alert} Small alert
This section is red.

### Back to normal
This section is not.
