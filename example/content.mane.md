---
title: Mane MarkDown example
kicker: Example
lede: All the features of the format on one page, one section for each. First you see the source, exactly as you write it in a .mane.md file, and then what it looks like on the page.
meta: Mane MarkDown · example page
note: Every `##` section is one feature, so just jump to the one you need.
footer: Rendered with [Mane MarkDown](https://github.com/ManeFunction/mane-md).
---

## Frontmatter

This is the main header of the document: `key: value` lines between two `---` lines at the very top of the file. It's
optional.

#### Source

```
---
title: Mane MarkDown example
kicker: Example
lede: All the features of the format on one page, one section for each. First you see the source, exactly as you write it in a .mane.md file, and then what it looks like on the page.
meta: Mane MarkDown · example page
note: Every `##` section is one feature, so just jump to the one you need.
footer: Rendered with [Mane MarkDown](https://github.com/ManeFunction/mane-md).
---
```

#### Result

The frontmatter renders only once per page, so look at the very top of the page to see it. The footer is at the very bottom.

---

## Headings and contents

`#` headings are hidden, because the page already takes its heading from `title`. Use `##` as a section header and `###` as a sub-header. `##` and `###` go to the table of contents and get an `id`, so you can link to them. `####` and lower are just plain headings.

#### Source

```
### A subsection
This one is in the table of contents, under its `##` section.

#### A plain heading
And this one is not.
```

#### Result

### A subsection
This one is in the table of contents, under its `##` section.

#### A plain heading
And this one is not.

---

## Plain Markdown

First of all, it's still Markdown, so everything from GitHub-flavored Markdown works here as usual.

#### Source

```
**Bold**, *italic*, `code` and [links](https://github.com/ManeFunction/mane-md).

| Block | What it shows |
|---|---|
| `:::row` | from 1 to 4 screenshots in a row |
| `:::side` | a tall screenshot with text next to it |

- lists
  - nested
  - items
- items
1. numbered
1. lists
```

#### Result

**Bold**, *italic*, `code` and [links](https://github.com/ManeFunction/mane-md).

| Block | What it shows |
|---|---|
| `:::row` | from 1 to 4 screenshots in a row |
| `:::side` | a tall screenshot with text next to it |

- lists
  - nested
  - items
- items
1. numbered
1. lists

---

## Dim text

Put a side remark in double braces, and it will be dimmed. It works in regular text and inside blocks, **but** not
across lines, so open and close the braces on the same line.

#### Source

```
Please wait{{, unless you are in a hurry, of course}}.
```

#### Result

Please wait{{, unless you are in a hurry, of course}}.

---

## Images

The usual `![alt](path "title")` gives you a figure with a caption, taken from the title (or from the alt text, if there
is no title). Click on the image to open it in the lightbox.

#### Source

```
![Just an image, but with a caption and a lightbox](images/setup.svg)
```

#### Result

![Just an image, but with a caption and a lightbox](images/setup.svg)

---

## Looping videos

There is no special syntax for these, just use the image one with a path to an `.mp4`, `.webm`, `.ogg` or `.mov` file, and
you will get a muted looping video. It plays only while it's on the screen, and you can click on it to pause.

#### Source

```
![A muted video, looping while you look at it](videos/demo.mp4)
```

#### Result

![A muted video, looping while you look at it](videos/demo.mp4)

---

## Video with sound

If you need sound, use `:::video`. It's a player with controls, and it never starts by itself. The first line is
`Title | path`, and the rest is a description, which is optional. Add `{loop}` to the opening line if you want the video to
start again when it ends.

#### Source

```
:::video {loop}
Sample video | videos/demo.mp4

Just a short clip with music, press play to hear it.
:::
```

#### Result

:::video {loop}
Sample video | videos/demo.mp4

Just a short clip with music, press play to hear it.
:::

---

## Comparison row

`:::row` puts from one to four screenshots in a row. Every item is one line: `Label | path | description`. If an
item needs a color, put it at the end of the line, like `{red}` (more about it in [Colors](#colors)).

#### Source

```
:::row
Setup | images/setup.svg | How it all starts {gold}
Problem | images/problem.svg | What is wrong with it for now {red}
Solution | images/solution.svg | How it should work {green}
:::
```

#### Result

:::row
Setup | images/setup.svg | How it all starts {gold}
Problem | images/problem.svg | What is wrong with it for now {red}
Solution | images/solution.svg | How it should work {green}
:::

---

## Side shot

`:::side` is for tall screenshots (from a phone, basically), it puts them next to the text. The first line is
`Label | path`, and everything after it is regular Markdown.

#### Source

```
:::side
Now | images/phone.svg {red}

You can use **Markdown** here, with lists and {{dim}} remarks, for example to describe:
- what the player sees
- what they have to do
:::
```

#### Result

:::side
Now | images/phone.svg {red}

You can use **Markdown** here, with lists and {{dim}} remarks, for example to describe:
- what the player sees
- what they have to do
:::

The screenshot goes on the left by default. If you want it on the right, add `{right}` to the opening line.

#### Source

```
:::side {right}
Now | images/phone.svg {green}

The same block, but the screenshot is on the right.
:::
```

#### Result

:::side {right}
Now | images/phone.svg {green}

The same block, but the screenshot is on the right.
:::

---

## Tree

`:::tree` takes a nested list and draws it as a tree, from top to bottom. The only thing to remember is to indent children
by two spaces.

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

`:::spoiler` hides its content until somebody clicks on it. Write the title right on the opening line, or it will be just
"Details".

#### Source

```
:::spoiler A bunch of details that not everybody needs
Inside it's just regular Markdown, so you can use:
- **lists**, tables and `code`
- images and {{dim}} remarks
:::
```

#### Result

:::spoiler A bunch of details that not everybody needs
Inside it's just regular Markdown, so you can use:
- **lists**, tables and `code`
- images and {{dim}} remarks
:::

---

## Colors

Nothing is colored by default. To set a color, add `{name}` or `{#hex}` at the end of a `:::row` line, the first
`:::side` line or a `:::tree` item. `paper.css` already has `red`, `green`, `gold`, `cyan` and `purple`, and if that's
not enough, add your own as `--color-name` in your stylesheet.

#### Source

```
:::row
Old menu | images/problem.svg | Three taps to get there {purple}
New menu | images/solution.svg | Only one tap {#b04a12}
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

:::row
Old menu | images/problem.svg | Three taps to get there {purple}
New menu | images/solution.svg | Only one tap {#b04a12}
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

You can put blocks inside other blocks, for example hide a `:::row` in a `:::spoiler`. Every `:::` line closes the
innermost open block, so count them :)

#### Source

```
:::spoiler Before and after
:::row
Before | images/setup.svg | The old flow {gold}
Fixed | images/solution.svg | The new flow {green}
:::
:::
```

#### Result

:::spoiler Before and after
:::row
Before | images/setup.svg | The old flow {gold}
Fixed | images/solution.svg | The new flow {green}
:::
:::

---

## Code stays literal

Nothing inside inline code or fenced code blocks is processed, so you can write about Mane MarkDown in Mane MarkDown.
And that's exactly what I'm doing here, this whole page relies on it.

#### Source

````
Inline: `{{not dimmed}}` and `:::row`.

```
:::tree
- stays as typed
:::
```
````

#### Result

Inline: `{{not dimmed}}` and `:::row`.

```
:::tree
- stays as typed
:::
```

---

## Alert sections

If a section is really important, add `{alert}` at the start of its heading (any level from `##` down), and the whole
section will turn red. It goes on until the next heading of the same or a higher level, or a `---` line.

#### Source

```
### {alert} Small alert
This section is red, so it's pretty hard to miss.

### Back to normal
And this one is just a regular section again.

#### {alert} Small alert
That's a small {alert} block within the normal section
```

#### Result

### {alert} Small alert
This section is red, so it's pretty hard to miss.

### Back to normal
And this one is just a regular section again.

#### {alert} Small alert
That's a small `{alert}` block within the normal section
