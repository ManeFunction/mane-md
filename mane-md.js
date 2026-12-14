/*!
 * Mane MarkDown v1.0.0 (https://github.com/ManeFunction/mane-md)
 * Copyright (c) 2026 Ilia Petrov-Komotskii (Mane Function). MIT License.
 *
 * Renders a *.mane.md file into a page: GitHub-flavored Markdown (via marked) plus
 * :::trio, :::side, :::tree, :::spoiler, :::video [{loop}] blocks, {{dim}} text,
 * {color} tokens and "## {alert} Title" headings. The full syntax is in docs/syntax.md.
 *
 * Browser: <script src="mane-md.js" data-src="content.mane.md"></script> renders the
 * page on load (data-src defaults to content.mane.md; data-manual turns that off, then
 * call ManeMD.mount({ src })). The page shell is created when the page has no #content.
 * Node: require("./mane-md.js").render(markdown) returns { meta, html, outline } (needs marked).
 */

(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.ManeMD = api;
})(typeof window !== "undefined" ? window : globalThis, function (root) {
  "use strict";

  const VERSION = "1.0.0";
  const DEFAULT_SRC = "content.mane.md";

  /* marked is loaded from jsDelivr when the page doesn't include it; pinned with SRI. */
  const MARKED_URL = "https://cdn.jsdelivr.net/npm/marked@15.0.12/marked.min.js";
  const MARKED_SRI = "sha384-948ahk4ZmxYVYOc+rxN1H2gM1EJ2Duhp7uHtZ4WSLkV4Vtx5MUqnV+l7u9B+jFv+";

  const SHELL_HTML = `
    <div class="page-shell">
      <aside class="toc-panel" aria-label="Table of contents">
        <div class="toc-brand">
          <p class="toc-kicker" id="doc-kicker" hidden></p>
          <p class="toc-title" id="doc-title">Loading…</p>
        </div>
        <nav class="toc-nav" id="toc" aria-label="Jump to section"></nav>
        <p class="toc-hint" id="doc-note" hidden></p>
      </aside>

      <div class="main-column">
        <div class="main-rail">
          <header class="doc-header" id="top">
            <p class="doc-meta" id="doc-meta"></p>
            <h1 class="doc-heading" id="doc-heading">Loading…</h1>
            <p class="doc-lede" id="doc-lede"></p>
          </header>

          <main class="doc-content" id="content" aria-live="polite">
            <div class="loading-state">Fetching content…</div>
          </main>

          <footer class="doc-footer" id="doc-footer" hidden>
            <p id="doc-footer-text"></p>
          </footer>
        </div>
      </div>
    </div>`;

  /** Added on its own when a custom layout leaves it out. */
  const LIGHTBOX_HTML = `
    <div class="lightbox" id="lightbox" hidden>
      <button type="button" class="lightbox-close" id="lightbox-close" aria-label="Close image">
        ×
      </button>
      <img id="lightbox-img" alt="" />
      <p class="lightbox-caption" id="lightbox-caption"></p>
    </div>`;

  /** Base URL of this script, so live-preview.js loads from next to it. */
  const SCRIPT = root.document && root.document.currentScript;
  const BASE_URL = SCRIPT && SCRIPT.src ? SCRIPT.src.replace(/[^/]*$/, "") : "";

  let CONTENT_URL = DEFAULT_SRC;
  let els = null;
  let pageReady = false;
  let closeMobileToc = () => {};
  /* Rebuilt on every render; the previous ones are disconnected first. */
  let videoObserver = null;
  let sectionObserver = null;

  const COPY_ICON = '<svg class="copy-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
  const CHECK_ICON = '<svg class="copy-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  const FAIL_ICON = '<svg class="copy-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

  /**
   * Renders a .mane.md file into the page. Options:
   *   src: URL of the .mane.md file (default content.mane.md, relative to the page)
   */
  async function mount(options = {}) {
    CONTENT_URL = options.src || DEFAULT_SRC;
    // A page with its own #content keeps its layout; every other element is optional.
    if (!root.document.getElementById("content")) {
      root.document.body.insertAdjacentHTML("afterbegin", SHELL_HTML);
    }
    if (!root.document.getElementById("lightbox")) {
      root.document.body.insertAdjacentHTML("beforeend", LIGHTBOX_HTML);
    }
    els = {
      content: document.getElementById("content"),
      toc: document.getElementById("toc"),
      docKicker: document.getElementById("doc-kicker"),
      docTitle: document.getElementById("doc-title"),
      docHeading: document.getElementById("doc-heading"),
      docLede: document.getElementById("doc-lede"),
      docMeta: document.getElementById("doc-meta"),
      docNote: document.getElementById("doc-note"),
      docFooter: document.getElementById("doc-footer"),
      docFooterText: document.getElementById("doc-footer-text"),
      lightbox: document.getElementById("lightbox"),
      lightboxImg: document.getElementById("lightbox-img"),
      lightboxCaption: document.getElementById("lightbox-caption"),
      lightboxClose: document.getElementById("lightbox-close"),
    };

    // Once per page: a second mount() re-renders into the same shell.
    if (!pageReady) {
      setupMobileToc();
      setupLightbox();
      pageReady = true;
    }

    try {
      await ensureMarked();
      const raw = await fetchMarkdown(CONTENT_URL);
      renderAll(raw);
      if (isLocalPreview()) loadLivePreview(raw);
    } catch (err) {
      console.error(err);
      els.content.innerHTML = `
        <div class="error-state">
          <p><strong>Could not load <code>${escapeHtml(CONTENT_URL)}</code>.</strong></p>
          <p>Serve this folder over HTTP (browsers block local <code>fetch</code> from <code>file://</code>):</p>
          <div class="copy-block">
            <pre><code>python3 -m http.server 8080</code></pre>
            <button type="button" class="copy-btn" aria-label="Copy command" title="Copy">${COPY_ICON}</button>
          </div>
          <p>Then open <code>http://localhost:8080</code>.</p>
        </div>`;
      setupCopyButtons(els.content);
    }
  }

  function setupCopyButtons(root) {
    root.querySelectorAll(".copy-block").forEach((block) => {
      const btn = block.querySelector(".copy-btn");
      const code = block.querySelector("code");
      if (!btn || !code) return;
      btn.addEventListener("click", async () => {
        const text = code.textContent;
        let ok = false;
        try {
          await navigator.clipboard.writeText(text);
          ok = true;
        } catch {
          // Fallback for contexts without the async clipboard API
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try { ok = document.execCommand("copy"); } catch { ok = false; }
          ta.remove();
        }
        btn.innerHTML = ok ? CHECK_ICON : FAIL_ICON;
        btn.title = ok ? "Copied!" : "Copy failed";
        btn.classList.toggle("is-copied", ok);
        clearTimeout(btn._resetTimer);
        btn._resetTimer = setTimeout(() => {
          btn.innerHTML = COPY_ICON;
          btn.title = "Copy";
          btn.classList.remove("is-copied");
        }, 1500);
      });
    });
  }

  let outline = [];

  function renderAll(raw) {
    const result = render(raw);
    outline = result.outline;
    applyMeta(result.meta);
    els.content.innerHTML = result.html;
    wrapAlertSections();
    buildToc();
    enhanceImages();
    enhanceVideos();
    observeActiveSection();
  }

  /** Rendered ## / ### elements, in the order of the outline. */
  function outlineHeadings() {
    return outline.map((entry) => document.getElementById(entry.id)).filter(Boolean);
  }

  /** Dev-only live preview lives in live-preview.js; only fetched on local hosts. */
  function isLocalPreview() {
    return (
      /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) ||
      new URLSearchParams(location.search).has("live")
    );
  }

  function loadLivePreview(raw) {
    window.__maneMdLiveHost = {
      contentUrl: CONTENT_URL,
      fetchMarkdown,
      render: renderAll,
      outline: () => outline,
      content: els.content,
      raw,
    };
    const script = document.createElement("script");
    script.src = BASE_URL + "live-preview.js";
    document.body.appendChild(script);
  }

  async function fetchMarkdown(url) {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return res.text();
  }

  function parseFrontmatter(raw) {
    const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
    if (!match) return { meta: {}, body: raw, bodyLine: 0 };

    const meta = {};
    match[1].split(/\r?\n/).forEach((line) => {
      const idx = line.indexOf(":");
      if (idx === -1) return;
      const key = line.slice(0, idx).trim();
      // Quotes come off only as a matching pair around the whole value.
      const value = line.slice(idx + 1).trim().replace(/^(["'])(.*)\1$/, "$2");
      if (key) meta[key] = value;
    });

    const bodyLine = raw.slice(0, raw.length - match[2].length).split("\n").length - 1;
    return { meta, body: match[2], bodyLine };
  }

  function applyMeta(meta) {
    const title = meta.title || document.title || "Untitled";
    document.title = title;
    setText(els.docTitle, title);
    setText(els.docHeading, title);
    setOptionalText(els.docLede, meta.lede);
    setOptionalText(els.docMeta, meta.meta);
    setOptionalText(els.docKicker, meta.kicker);

    setInlineField(els.docNote, meta.note);
    setInlineField(els.docFooterText, meta.footer);
    if (els.docFooter) els.docFooter.hidden = !meta.footer;
  }

  function setText(el, text) {
    if (el) el.textContent = text;
  }

  /** Shown only while the field has a value; live re-renders show it again. */
  function setOptionalText(el, text) {
    if (!el) return;
    el.textContent = text || "";
    el.hidden = !text;
  }

  function setInlineField(el, value) {
    if (!el) return;
    if (!value) {
      el.hidden = true;
      el.textContent = "";
      return;
    }
    el.hidden = false;
    el.innerHTML = createCompiler().renderInlineText(value);
  }

  /* ——— Compiler ———
   * render() makes a fresh compiler for every call: the code stash, the figure count and
   * the color check live in its closure, so renders never share or leak state.
   */
  /**
   * Mane MarkDown text → { meta, html, outline }. meta holds the frontmatter fields; html
   * is the document body; outline lists its ## and ### headings in page order as
   * { level, id, text, alert, line } (line: 0-based line in raw). Alert sections, the
   * TOC and media behavior are added by mount().
   * Options: isColorDeclared(name) says whether --color-<name> exists (default: asks
   * the page's CSS; without a DOM every name is accepted).
   */
  function render(raw, options = {}) {
    const { meta, body, bodyLine } = parseFrontmatter(String(raw));
    const { html, outline } = createCompiler(options).renderBody(body);
    attachSourceLines(outline, body, bodyLine);
    return { meta, html, outline };
  }

  /**
   * Gives each outline entry the source line of its heading. marked finds the headings
   * in the source (ATX and setext, skipping code); they are matched to the rendered
   * ones in order by level and slug, so a heading the page doesn't show is skipped.
   */
  function attachSourceLines(outline, body, bodyLine) {
    const found = sourceHeadings(String(body).replace(/\r\n?/g, "\n"));
    let from = 0;
    let line = bodyLine;
    outline.forEach((entry) => {
      const base = slugify(entry.text);
      let k = found.findIndex((h, i) => i >= from && h.level === entry.level && h.slug === base);
      if (k < 0) k = found.findIndex((h, i) => i >= from && h.level === entry.level);
      if (k >= 0) {
        line = bodyLine + found[k].line;
        from = k + 1;
      }
      entry.line = line;
    });
  }

  /** ## and ### headings of markdown as { level, slug, line }, in source order. */
  function sourceHeadings(md) {
    const marked = getMarked();
    const out = [];
    const walk = (tokens, source, offset) => {
      let cursor = 0;
      tokens.forEach((token) => {
        const at = token.raw ? source.indexOf(token.raw, cursor) : -1;
        const start = at >= 0 ? at : cursor;
        if (at >= 0) cursor = at + token.raw.length;
        const line = offset + source.slice(0, start).split("\n").length - 1;
        if (token.type === "heading" && (token.depth === 2 || token.depth === 3)) {
          const text = stripHtml(marked.parseInline(token.text.replace(/^\s*\{alert\}\s*/i, "")));
          out.push({ level: token.depth, slug: slugify(text), line });
        }
        const inner = token.raw || "";
        if (token.tokens && token.type !== "heading") walk(token.tokens, inner, line);
        if (token.items) walk(token.items, inner, line);
      });
    };
    walk(marked.lexer(md, { gfm: true }), md, 0);
    return out;
  }

  /* ——— Code protection ———
   * Fenced code blocks and inline code spans are swapped for placeholders before
   * any Mane MarkDown syntax is processed, so examples like `:::trio` or `{{dim}}`
   * inside code stay literal. Everything that hands text to marked goes through
   * renderMarkdown / renderInline / plainText, which put the code back.
   */
  const CODE_OPEN = "";
  const CODE_CLOSE = "";
  const CODE_MARK = /(\d+)/g;
  const BLOCK_OPEN = "\ue002";
  const BLOCK_CLOSE = "\ue003";
  const BLOCK_MARK = /\ue002(\d+)\ue003/g;
  const HEADING_OPEN = "\ue004";
  const HEADING_CLOSE = "\ue005";
  const HEADING_ID = /\ue004(\d+)\ue005/g;
  const BLOCK_PARAGRAPH = /<p>\ue002(\d+)\ue003<\/p>\n?/g;

  /** Known {options} on a block's opening line. */
  const VIDEO_OPTIONS = new Set(["loop"]);
  const NO_OPTIONS = new Set();

  function parseBlockOptions(text, known, block) {
    const options = new Set();
    for (const [, name] of String(text || "").matchAll(/\{([a-z][a-z0-9-]*)\}/gi)) {
      const key = name.toLowerCase();
      if (known.has(key)) options.add(key);
      else console.warn(`Mane MarkDown: unknown option {${name}} on :::${block}`);
    }
    return options;
  }

  function createCompiler(options = {}) {
    const isColorDeclared = options.isColorDeclared || defaultIsColorDeclared;
    const codeStash = [];
    let figureCounter = 0;

    function stashCode(code) {
      codeStash.push(code);
      return CODE_OPEN + (codeStash.length - 1) + CODE_CLOSE;
    }

    function protectCode(markdown) {
      return String(markdown)
        // Fenced blocks (``` or ~~~), closed by the same fence or the end of the file.
        .replace(
          /^([ \t]*)(\x60{3,}|~{3,})[^\n]*(?:\n[\s\S]*?)?(?:\n[ \t]*\2[\x60~]*[ \t]*(?=\r?\n|$)|(?![\s\S]))/gm,
          (block, indent) => indent + stashCode(block.slice(indent.length))
        )
        // Inline code spans; never across a blank line.
        .replace(
          /(?<![\x60\\])(\x60+)(?!\x60)(?:(?!\n[ \t]*\n)[\s\S])*?(?<!\x60)\1(?!\x60)/g,
          (span) => stashCode(span)
        );
    }

    /**
     * Rendered block HTML is stashed too, so outer passes ({{dim}}, other blocks) and
     * marked never touch it: marked sees a one-line placeholder paragraph, which is
     * swapped for the block HTML after parsing. Block HTML may hold blank lines
     * (code in a spoiler) that would end a raw HTML block early inside marked.
     */
    function finishedBlock(html) {
      codeStash.push(html);
      return `\n\n${BLOCK_OPEN}${codeStash.length - 1}${BLOCK_CLOSE}\n\n`;
    }

    function restoreCode(text) {
      return String(text).replace(CODE_MARK, (_, i) => codeStash[Number(i)] ?? "");
    }

    function restoreBlocks(html) {
      return String(html)
        .replace(BLOCK_PARAGRAPH, (_, i) => codeStash[Number(i)] ?? "")
        .replace(BLOCK_MARK, (_, i) => codeStash[Number(i)] ?? "");
    }

    /** Protected markdown → HTML ({{dim}} applied, code restored). */
    function renderMarkdown(text, renderer) {
      const marked = getMarked();
      const md = restoreCode(applyInlineTags(text));
      const options = renderer ? { gfm: true, breaks: false, renderer } : { gfm: true, breaks: false };
      return restoreBlocks(marked.parse(md, options));
    }

    function renderInline(text) {
      return getMarked().parseInline(restoreCode(applyInlineTags(text)), { gfm: true });
    }

    /** Protected text → original plain text (labels, captions, paths). */
    function plainText(text) {
      return restoreCode(text);
    }

    /** → { html, outline }. Heading ids are given in page order, after every block is in place. */
    function renderBody(markdown) {
      const outline = [];
      const html = renderFragment(protectCode(markdown)).replace(HEADING_ID, (_, i) => {
        const heading = headings[Number(i)];
        const text = stripHtml(heading.html);
        const id = uniqueSlug(text, slugCounts);
        outline.push({ level: heading.level, id, text, alert: heading.alert });
        return id;
      });
      return { html, outline };
    }

    /** Protected markdown → HTML: blocks first, then marked with the page renderer. */
    function renderFragment(md) {
      return renderMarkdown(transformBlocks(md), pageRenderer());
    }

    let renderer = null;
    const slugCounts = Object.create(null);
    const headings = [];

    /** The marked renderer for the page and every block body (ids, figures, alerts). */
    function pageRenderer() {
      if (renderer) return renderer;
      const marked = getMarked();
      if (!marked) {
        throw new Error("marked.js failed to load");
      }

      renderer = new marked.Renderer();

      renderer.heading = function (token) {
        let text = this.parser.parseInline(token.tokens);
        const level = token.depth;

        if (level === 1) {
          return ""; // page H1 comes from frontmatter
        }
        if (level > 3) {
          return `<h${level}>${text}</h${level}>`;
        }

        // ## {alert} Title
        const isAlert = /^\s*\{alert\}\s*/i.test(text);
        if (isAlert) {
          text = text.replace(/^\s*\{alert\}\s*/i, "");
        }

        // Block bodies render before the text around them, so the id is filled in later.
        const index = headings.push({ level, html: text, alert: isAlert }) - 1;
        const alertClass = isAlert ? ' class="is-alert"' : "";
        return `<h${level} id="${HEADING_OPEN}${index}${HEADING_CLOSE}"${alertClass}>${text}</h${level}>`;
      };

      renderer.image = function (token) {
        figureCounter += 1;
        const href = token.href || "";
        const title = token.title || "";
        const text = token.text || "";
        const caption = title || text || `Screenshot ${figureCounter}`;
        return `
          <figure class="shot">
            ${mediaElement(href, text || caption, caption)}
            <figcaption>${escapeHtml(caption)}</figcaption>
          </figure>`;
      };

      return renderer;
    }

    /* ——— Blocks ———
     * A block opens with a line ":::name [text]" and closes with a line ":::". Blocks
     * nest: every ":::" closes the innermost open block. An unclosed block, or one
     * whose body doesn't fit its shape, stays literal text. Each handler gets the text
     * after the name and the body (still code-protected) and returns HTML, or null.
     */
    const BLOCKS = {
      trio: trioBlock,
      side: sideBlock,
      tree: treeBlock,
      spoiler: spoilerBlock,
      video: videoBlock,
    };

    function transformBlocks(md) {
      const lines = String(md).split(/\r?\n/);
      const out = [];
      let i = 0;
      while (i < lines.length) {
        const open = matchOpening(lines[i]);
        const end = open ? findClosing(lines, i + 1) : -1;
        const html = end >= 0 ? BLOCKS[open.name](open.text, lines.slice(i + 1, end).join("\n")) : null;
        if (html == null) {
          out.push(lines[i]);
          i += 1;
          continue;
        }
        out.push(finishedBlock(html));
        i = end + 1;
      }
      return out.join("\n");
    }

    /** ":::name text" → { name, text } for a known block, else null. */
    function matchOpening(line) {
      const match = line.match(/^ {0,3}:::([a-z]+)(?:[ \t]+(.*?))?[ \t]*$/);
      if (!match || !Object.hasOwn(BLOCKS, match[1])) return null;
      return { name: match[1], text: match[2] || "" };
    }

    /** Index of the ":::" line that closes the block opened before `from`, or -1. */
    function findClosing(lines, from) {
      let depth = 1;
      for (let i = from; i < lines.length; i += 1) {
        if (/^ {0,3}:::[ \t]*$/.test(lines[i])) {
          depth -= 1;
          if (depth === 0) return i;
        } else if (matchOpening(lines[i])) {
          depth += 1;
        }
      }
      return -1;
    }

    /** First non-blank body line and the trimmed rest. */
    function splitHead(body) {
      const lines = body.split("\n");
      let i = 0;
      while (i < lines.length && !lines[i].trim()) i += 1;
      if (i >= lines.length) return null;
      return { head: lines[i], rest: lines.slice(i + 1).join("\n").trim() };
    }

    function labelSpan(label) {
      return label ? `<span class="shot-trio-label">${escapeHtml(label)}</span>` : "";
    }

    /** Text after the block name may only hold {options} from `known`. */
    function blockOptions(text, known, block) {
      const options = parseBlockOptions(text, known, block);
      const rest = text.replace(/\{[a-z][a-z0-9-]*\}/gi, "").trim();
      if (rest) console.warn(`Mane MarkDown: ignored "${plainText(rest)}" after :::${block}`);
      return options;
    }

    /**
     * Sound video player (no autoplay; native controls; unmuted by default).
     *
     * :::video
     * Track title | videos/theme.mp4
     *
     * Optional description under the player.
     * :::
     *
     * Options on the opening line: :::video {loop} replays the video when it ends.
     */
    function videoBlock(text, body) {
      const options = blockOptions(text, VIDEO_OPTIONS, "video");
      const parts = splitHead(body);
      const head = parts && parseLabelPath(parts.head, isVideoPath);
      if (!head) return null;

      const caption = head.label || "Video";
      const bodyHtml = parts.rest
        ? `<div class="shot-video-sound-body">${renderFragment(parts.rest).trim()}</div>`
        : "";
      const loop = options.has("loop") ? ' data-loop="1"' : "";
      return `<figure class="shot-video-sound"><video class="shot-video-sound-el" src="${escapeAttr(head.src)}" controls playsinline${loop} preload="metadata" title="${escapeAttr(caption)}"></video><figcaption>${labelSpan(head.label)}${bodyHtml}</figcaption></figure>`;
    }

    /**
     * Collapsible spoiler (collapsed by default).
     *
     * :::spoiler Optional title
     * Hidden content…
     * :::
     *
     * Title may sit on the opening line or the first body line.
     */
    function spoilerBlock(text, body) {
      let title = text.trim();
      let rest = body.trim();

      if (!title) {
        const parts = splitHead(body);
        if (parts) {
          const first = parts.head.trim();
          const isContentStart =
            /^(:::|[-*+]|\d+\.|!\[|<|)/.test(first) ||
            isMediaPath(first.split("|")[0].trim());
          if (!isContentStart) {
            title = first;
            rest = parts.rest;
          }
        }
      }

      const titleHtml = renderInline(title || "Details");
      const innerHtml = rest ? renderFragment(rest).trim() : "";
      return `<details class="spoiler"><summary class="spoiler-summary">${titleHtml}</summary><div class="spoiler-body">${innerHtml}</div></details>`;
    }

    /**
     * Vertical tree from nested markdown lists.
     *
     * :::tree
     * - Root
     *   - Child A {red}
     *     - Leaf {#ffaaff}
     *   - Child B
     * :::
     *
     * Optional node color at the end of the item: {name} or {#hex}.
     */
    function treeBlock(text, body) {
      blockOptions(text, NO_OPTIONS, "tree");
      const roots = parseMdListTree(body);
      if (!roots.length) return null;
      return `<div class="tree-view" role="tree">${renderTreeForest(roots)}</div>`;
    }

    function parseMdListTree(text) {
      const root = { text: "", children: [], color: null };
      const stack = [{ indent: -1, node: root }];

      text.split("\n").forEach((rawLine) => {
        const match = rawLine.match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
        if (!match) return;

        const indent = match[1].replace(/\t/g, "  ").length;
        const { text: label, color } = takeColor(match[3]);
        const node = {
          text: label,
          color: color || inferColor(plainText(label)),
          children: [],
        };

        while (stack.length > 1 && indent <= stack[stack.length - 1].indent) {
          stack.pop();
        }

        stack[stack.length - 1].node.children.push(node);
        stack.push({ indent, node });
      });

      return root.children;
    }

    function renderTreeForest(nodes) {
      return `<ul class="tree-level">${nodes.map(renderTreeNode).join("")}</ul>`;
    }

    function renderTreeNode(node) {
      const label = renderInline(node.text);
      const kids = node.children.length ? renderTreeForest(node.children) : "";
      return `<li class="tree-node" role="treeitem"><div class="tree-card${colorAttrs(node.color)}>${label}</div>${kids}</li>`;
    }

    /**
     * Vertical screenshot + text panel.
     *
     * :::side
     * Problem | images/hub.png
     *
     * Body text here. Supports **markdown**, lists, and {{dim}} text.
     * :::
     *
     * Optional color at the end of the first line: Problem | images/hub.png {red}
     */
    function sideBlock(text, body) {
      blockOptions(text, NO_OPTIONS, "side");
      const parts = splitHead(body);
      if (!parts) return null;

      const { text: headText, color: explicitColor } = takeColor(parts.head);
      const head = parseLabelPath(headText, isMediaPath);
      if (!head) return null;

      const color = explicitColor || inferColor(head.label);
      figureCounter += 1;
      const caption = head.label || "Screenshot";
      const textInner = parts.rest ? renderFragment(parts.rest) : "";

      return `<div class="shot-side${colorAttrs(color)}><figure class="shot-side-media">${mediaElement(head.src, caption, caption)}</figure><div class="shot-side-text">${labelSpan(head.label)}<div class="shot-side-body">${textInner}</div></div></div>`;
    }

    /**
     * Comparison row, 1–4 items, one per line: Label | path | optional description
     *
     * :::trio
     * Setup | images/a.png | Short description
     * Problem | images/b.png | How it works now
     * Solution | images/c.png | How it should work {#7cf29a}
     * :::
     *
     * Optional color at the end of the line: {name} or {#hex}. Without one, labels
     * starting with Setup / Problem / Solution (and synonyms) get gold / red / green.
     */
    function trioBlock(text, body) {
      blockOptions(text, NO_OPTIONS, "trio");
      const items = [];

      body.split("\n").forEach((rawLine) => {
        if (!rawLine.trim()) return;
        const { text: line, color } = takeColor(rawLine);
        const parts = line.split("|").map((s) => s.trim());
        if (parts.length < 2 || !isMediaPath(plainText(parts[1]))) return;
        const label = plainText(parts[0]);
        items.push({
          label,
          color: color || inferColor(label),
          src: plainText(parts[1]),
          desc: plainText(parts.slice(2).join(" | ")),
        });
      });

      if (!items.length) return null;

      const cols = Math.min(items.length, 4);
      const figures = items
        .map((item) => {
          figureCounter += 1;
          const caption = [item.label, item.desc].filter(Boolean).join(" — ");
          const descHtml = item.desc
            ? `<span class="shot-trio-desc">${escapeHtml(item.desc)}</span>`
            : "";
          return `<figure class="shot-trio-item${colorAttrs(item.color)}>${mediaElement(item.src, caption || item.label || "Screenshot", caption)}<figcaption>${labelSpan(item.label)}${descHtml}</figcaption></figure>`;
        })
        .join("");

      return `<div class="shot-trio" data-cols="${cols}">${figures}</div>`;
    }

    /** "Label | path" → { label, src }, or null when the line has another shape. */
    function parseLabelPath(line, acceptPath) {
      const parts = line.split("|").map((s) => s.trim());
      if (parts.length !== 2) return null;
      const src = plainText(parts[1]);
      if (!acceptPath(src)) return null;
      return { label: plainText(parts[0]), src };
    }

    function takeColor(line) {
      const str = String(line);
      const match = str.match(COLOR_TOKEN);
      if (!match) return { text: str.trim(), color: null };
      return { text: str.slice(0, match.index).trim(), color: resolveColor(match[1]) };
    }

    function resolveColor(token) {
      if (token.startsWith("#")) return token;
      const name = token.toLowerCase();
      if (!isColorDeclared(name)) {
        console.warn(`Mane MarkDown: unknown color {${token}}; declare --color-${name} in your CSS`);
        return null;
      }
      return `var(--color-${name})`;
    }

    /** Default colors from label wording, used only when no {color} is given. */
    function inferColor(label) {
      const t = (label || "").toLowerCase();
      let name = null;
      if (/^(now|current|today|problem|bad)\b/.test(t) || /\bnow\b/.test(t)) name = "red";
      else if (/^(should|goal|better|ideal|fixed|good|solution)\b/.test(t) || /should/.test(t)) name = "green";
      else if (/^(setup|before|context|start)\b/.test(t)) name = "gold";
      return name ? resolveColor(name) : null;
    }

    return {
      renderBody,
      /** One line of Markdown (frontmatter fields), with code protected. */
      renderInlineText: (text) => renderInline(protectCode(text)),
    };
  }

  function getMarked() {
    return root.marked;
  }

  /** Loads marked from the CDN unless the page already has it. */
  function ensureMarked() {
    if (getMarked()) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = MARKED_URL;
      script.integrity = MARKED_SRI;
      script.crossOrigin = "anonymous";
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("marked.js failed to load from " + MARKED_URL));
      document.head.appendChild(script);
    });
  }

  /* ——— Colors ———
   * {name}  → var(--color-name), declared in the "Mane MarkDown palette" in mane-md.css.
   * {#hex}  → used as is (#rgb, #rgba, #rrggbb, #rrggbbaa).
   * The token goes at the end of the item line. Unknown names are ignored with a console warning.
   */
  const COLOR_TOKEN = /\s*\{(#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})|[a-z][a-z0-9-]*)\}\s*$/i;

  function defaultIsColorDeclared(name) {
    if (!root.document || typeof getComputedStyle !== "function") return true;
    return Boolean(
      getComputedStyle(root.document.documentElement).getPropertyValue(`--color-${name}`).trim()
    );
  }

  /** Closes an open class attribute and adds the color: `class="x${colorAttrs(c)}>` */
  function colorAttrs(color) {
    return color
      ? ` has-color" style="--item-color: ${escapeAttr(color)}"`
      : '"';
  }

  function isImagePath(path) {
    return /\.(png|jpe?g|gif|webp|svg)(\?.*)?$/i.test(path);
  }

  function isVideoPath(path) {
    return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(path);
  }

  function isMediaPath(path) {
    return isImagePath(path) || isVideoPath(path);
  }

  /** Shared <img> / <video> for markdown, :::side, and :::trio. */
  function mediaElement(src, alt, caption) {
    const safeSrc = escapeAttr(src);
    const safeAlt = escapeAttr(alt || "");
    const safeCaption = escapeAttr(caption || alt || "");

    if (isVideoPath(src)) {
      return `<video class="shot-video" src="${safeSrc}" data-caption="${safeCaption}" muted loop playsinline preload="metadata" title="${safeAlt}"></video>`;
    }

    return `<img src="${safeSrc}" alt="${safeAlt}" loading="lazy" data-caption="${safeCaption}" />`;
  }

  /** {{dim text}} → <span class="dim">…</span>. Runs on code-protected text only. */
  function applyInlineTags(markdown) {
    return String(markdown).replace(/\{\{([^{}\n]+?)\}\}/g, '<span class="dim">$1</span>');
  }

  /**
   * Wraps headings marked with {alert} (+ following content until next same-or-higher
   * heading or HR) in the red alert block. Works on ## and ###.
   *
   * ## {alert} Disclaimer
   * ### {alert} Risk note
   */
  function wrapAlertSections() {
    const headings = [...els.content.querySelectorAll("h2.is-alert, h3.is-alert")];

    headings.forEach((heading) => {
      const wrap = document.createElement("section");
      wrap.className = "alert-block";
      wrap.setAttribute("aria-label", "Alert");
      heading.parentNode.insertBefore(wrap, heading);
      wrap.appendChild(heading);

      let node = wrap.nextSibling;
      while (node) {
        if (node.nodeType === 1) {
          const tag = node.tagName;
          if (tag === "HR") break;
          if (tag === "H2") break;
          if (heading.tagName === "H3" && tag === "H3") break;
          if (node.classList && node.classList.contains("alert-block")) break;
        }
        const current = node;
        node = node.nextSibling;
        wrap.appendChild(current);
      }
    });
  }

  function buildToc() {
    if (!els.toc) return;
    if (!outline.length) {
      els.toc.innerHTML = `<p class="toc-hint">No sections yet — add ## and ### headings in ${escapeHtml(CONTENT_URL)}.</p>`;
      return;
    }

    const list = document.createElement("ul");
    list.className = "toc-list";

    outline.forEach((entry) => {
      const li = document.createElement("li");
      li.className = entry.level === 2 ? "toc-h2" : "toc-h3";
      if (entry.alert) {
        li.classList.add("toc-alert");
      }

      const a = document.createElement("a");
      a.href = `#${entry.id}`;
      a.textContent = entry.text;
      a.addEventListener("click", () => closeMobileToc());

      li.appendChild(a);
      list.appendChild(li);
    });

    els.toc.innerHTML = "";
    els.toc.appendChild(list);
  }

  function enhanceImages() {
    els.content.querySelectorAll("img").forEach((img) => {
      img.addEventListener("click", () => openLightbox(img));
    });
  }

  /**
   * Autoplay muted looping videos while on screen; click toggles pause/play.
   * User pause sticks until they click play again (also resets when leaving view).
   * Sound players (.shot-video-sound-el) are excluded — they use native controls.
   */
  function enhanceVideos() {
    if (videoObserver) videoObserver.disconnect();
    videoObserver = null;

    const videos = [...els.content.querySelectorAll("video.shot-video")];
    const soundVideos = [
      ...els.content.querySelectorAll("video.shot-video-sound-el"),
    ];

    soundVideos.forEach((video) => {
      // {loop}: restart on "ended" instead of the native loop attribute, which
      // leaves Safari with a broken (crossed-out) player.
      if (video.dataset.loop === "1") {
        video.addEventListener("ended", () => {
          video.currentTime = 0;
          const play = video.play();
          if (play && play.catch) play.catch(() => {});
        });
      }
      const applyRatio = () => {
        if (!video.videoWidth || !video.videoHeight) return;
        video.style.aspectRatio = `${video.videoWidth} / ${video.videoHeight}`;
      };
      if (video.readyState >= 1) applyRatio();
      else video.addEventListener("loadedmetadata", applyRatio, { once: true });
    });

    if (!videos.length) return;

    const tryPlay = (video) => {
      if (video.dataset.userPaused === "1") return;
      const play = video.play();
      if (play && typeof play.catch === "function") play.catch(() => {});
    };

    videos.forEach((video) => {
      video.controls = false;
      video.setAttribute("playsinline", "");
      video.muted = true;
      video.loop = true;

      const applyRatio = () => {
        if (!video.videoWidth || !video.videoHeight) return;
        video.style.aspectRatio = `${video.videoWidth} / ${video.videoHeight}`;
      };
      if (video.readyState >= 1) applyRatio();
      else video.addEventListener("loadedmetadata", applyRatio, { once: true });

      video.addEventListener("click", () => {
        if (video.paused) {
          video.dataset.userPaused = "0";
          tryPlay(video);
          video.classList.remove("is-paused");
        } else {
          video.pause();
          video.dataset.userPaused = "1";
          video.classList.add("is-paused");
        }
      });
    });

    videoObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target;
          if (entry.isIntersecting) {
            tryPlay(video);
            if (video.dataset.userPaused !== "1") {
              video.classList.remove("is-paused");
            }
          } else {
            video.pause();
            video.dataset.userPaused = "0";
            video.classList.remove("is-paused");
          }
        });
      },
      { threshold: .35 }
    );

    videos.forEach((video) => videoObserver.observe(video));
  }

  function observeActiveSection() {
    if (sectionObserver) sectionObserver.disconnect();
    sectionObserver = null;
    if (!els.toc) return;
    const links = [...els.toc.querySelectorAll("a")];
    if (!links.length) return;

    const byId = Object.create(null);
    links.forEach((a) => {
      const id = a.getAttribute("href").slice(1);
      byId[id] = a;
    });

    const headings = outlineHeadings();
    sectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (!visible.length) return;

        const id = visible[0].target.id;
        links.forEach((a) => a.classList.toggle("is-active", a === byId[id]));
      },
      {
        rootMargin: "-15% 0px -65% 0px",
        threshold: [0, .25, 1],
      }
    );

    headings.forEach((h) => sectionObserver.observe(h));
  }

  function setupLightbox() {
    const close = () => {
      els.lightbox.hidden = true;
      els.lightboxImg.removeAttribute("src");
      document.body.style.overflow = "";
    };

    els.lightboxClose.addEventListener("click", (e) => {
      e.stopPropagation();
      close();
    });
    els.lightbox.addEventListener("click", close);
    els.lightboxImg.addEventListener("click", (e) => e.stopPropagation());
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !els.lightbox.hidden) close();
    });
  }

  function openLightbox(img) {
    els.lightboxImg.src = img.currentSrc || img.src;
    els.lightboxImg.alt = img.alt || "";
    els.lightboxCaption.textContent =
      img.dataset.caption || img.closest("figure")?.querySelector("figcaption")?.textContent || img.alt || "";
    els.lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function setupMobileToc() {
    const panel = document.querySelector(".toc-panel");
    if (!panel) return;

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "toc-toggle";
    toggle.setAttribute("aria-expanded", "false");
    toggle.innerHTML = "<span aria-hidden=\"true\">☰</span> Contents";
    document.body.appendChild(toggle);

    const overlay = document.createElement("div");
    overlay.className = "toc-overlay";
    document.body.appendChild(overlay);

    const open = () => {
      panel.classList.add("is-open");
      overlay.classList.add("is-visible");
      toggle.setAttribute("aria-expanded", "true");
    };
    const close = () => {
      panel.classList.remove("is-open");
      overlay.classList.remove("is-visible");
      toggle.setAttribute("aria-expanded", "false");
    };

    toggle.addEventListener("click", () => {
      if (panel.classList.contains("is-open")) close();
      else open();
    });
    overlay.addEventListener("click", close);

    closeMobileToc = close;
  }

  /** counts holds every id handed out, so "Section" after "Section 2" can't reuse section-2. */
  function uniqueSlug(text, counts) {
    const base = slugify(text) || "section";
    let slug = base;
    for (let n = 2; counts[slug]; n += 1) slug = `${base}-${n}`;
    counts[slug] = true;
    return slug;
  }

  /** Lowercase words joined by "-": accents dropped from Latin letters, other scripts kept. */
  function slugify(text) {
    return text
      .toLowerCase()
      .normalize("NFKD")
      .replace(/([a-z])[\u0300-\u036f]+/g, "$1")
      .normalize("NFC")
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  }

  /** Text content of inline HTML (heading text for slugs); works without a DOM. */
  function stripHtml(html) {
    const named = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\xa0" };
    return String(html)
      .replace(/<[^>]*>/g, "")
      .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, ent) => {
        if (ent[0] !== "#") return named[ent.toLowerCase()] ?? whole;
        const code = ent[1] === "x" || ent[1] === "X" ? parseInt(ent.slice(2), 16) : parseInt(ent.slice(1), 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : whole;
      });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, "&#39;");
  }

  /* Auto-mount unless the script tag says data-manual. */
  if (SCRIPT && !SCRIPT.hasAttribute("data-manual")) {
    const src = SCRIPT.getAttribute("data-src") || DEFAULT_SRC;
    const start = () => mount({ src });
    if (root.document.readyState === "loading") {
      root.document.addEventListener("DOMContentLoaded", start, { once: true });
    } else {
      start();
    }
  }

  return { version: VERSION, render, mount };
});
