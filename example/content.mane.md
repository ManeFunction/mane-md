---
title: Mane MarkDown example
kicker: Example
lede: Every block of the format on one page. Open content.mane.md next to it to see the source.
meta: Mane MarkDown · example page
note: Sections from ## and ### headings show up here.
footer: Rendered with [Mane MarkDown](https://github.com/ManeFunction/mane-md).
---

## {alert} Read this first
> Alert sections are red. Put `{alert}` at the start of a `##` or `###` heading; the section runs to the next heading
> of the same level, or to a `---` line.

---

## Plain Markdown

Everything from GitHub-flavored Markdown works: **bold**, *italic*, `code`, [links](https://github.com/ManeFunction/mane-md),
tables and lists.

| Block | What it shows |
|---|---|
| `:::trio` | 1–4 screenshots in a row |
| `:::side` | a tall screenshot next to text |
| `:::tree` | a tree from a nested list |

Use double braces for a side remark: {{this text is dimmed}}.

![A plain image gets a caption and opens in a lightbox](images/setup.svg)

---

## Comparison row

:::trio
Setup | images/setup.svg | How the scene starts
Problem | images/problem.svg | What goes wrong now
Solution | images/solution.svg | How it should work
:::

Labels that start with Setup, Problem or Solution (and similar words) get gold, red and green. Any other color goes
at the end of the line:

:::trio
Old menu | images/problem.svg | Three taps {purple}
New menu | images/solution.svg | One tap {#00d2ff}
:::

---

## Side shot

:::side
Now | images/phone.svg

The text next to a tall screenshot can hold **Markdown**, lists and {{dim}} remarks:
- what the player sees
- what they have to do
:::

---

## Tree

:::tree
- Main menu
  - Play {green}
    - Campaign
    - Arena
  - Shop {gold}
  - Settings
:::

---

## Spoiler

:::spoiler Long details, collapsed by default
The inside is ordinary Markdown:
- **lists**, tables and `code`
- images and {{dim}} remarks
:::

### {alert} Small alert
A `###` alert ends at the next `###` heading.

### Back to normal
This section is not red.
