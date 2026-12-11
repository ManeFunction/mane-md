/**
 * Mane MarkDown live preview (dev only). mane-md.js loads it only when the page is
 * served from localhost / 127.0.0.1 or opened with ?live.
 *
 *  - polls content.mane.md and re-renders in place on change;
 *  - survives full page reloads (Rider's preview reloads on save) by keeping
 *    the scroll position and the last seen markdown in sessionStorage;
 *  - after an edit, scrolls to the section that changed, unless it's on screen;
 *  - caret sync: follows the editor caret published by the Rider LivePlugin
 *    script (tools/caret-sync/plugin.kts), if running.
 */

(function () {
  const host = window.__maneMdLiveHost;
  if (!host) return;

  const CONTENT_URL = host.contentUrl;
  const fetchMarkdown = host.fetchMarkdown;
  const els = { content: host.content };
  let currentRaw = host.raw;

  function renderAll(raw) {
    currentRaw = raw;
    host.render(raw);
  }

  /**
   * Small dev badge (bottom-right): shows live / caret-sync status; click reloads.
   * Shift+R also reloads.
   */
  const badge = document.createElement("button");
  badge.type = "button";
  badge.title = "Live preview — click (or Shift+R) to reload";
  badge.style.cssText =
    "position:fixed;right:12px;bottom:12px;z-index:9999;padding:4px 10px;" +
    "font:12px/1.4 system-ui,sans-serif;color:#fff;background:rgba(20,20,28,.85);" +
    "border:1px solid rgba(255,255,255,.2);border-radius:999px;cursor:pointer;opacity:.75";
  const setBadge = (caretOn) => {
    badge.textContent = "↻ live · caret " + (caretOn ? "on" : "off");
    badge.style.borderColor = caretOn ? "#4ade80" : "rgba(255,255,255,.2)";
  };
  setBadge(false);
  badge.addEventListener("click", () => location.reload());
  document.addEventListener("keydown", (e) => {
    if (e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey && e.code === "KeyR") location.reload();
  });
  document.body.appendChild(badge);

  const LIVE_KEY = "live-preview:" + location.pathname;

  function startLivePreview(raw) {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    let saved = null;
    try {
      saved = JSON.parse(sessionStorage.getItem(LIVE_KEY) || "null");
    } catch (_) {}

    if (saved && saved.raw !== raw) {
      settleScroll(() => scrollForEdit(saved.raw, raw, saved.anchor));
    } else if (saved && saved.anchor) {
      settleScroll(() => restoreAnchor(saved.anchor));
    }

    const live = { caretLine: null };
    startCaretSync(live);

    let lastRaw = raw;
    let saveTimer = 0;
    const save = () => {
      try {
        sessionStorage.setItem(
          LIVE_KEY,
          JSON.stringify({ raw: lastRaw, anchor: captureAnchor() })
        );
      } catch (_) {}
    };
    save();
    window.addEventListener("scroll", () => {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(save, 150);
    }, { passive: true });
    window.addEventListener("pagehide", save);

    const POLL_MS = 700;
    const tick = async () => {
      try {
        const next = await fetchMarkdown(CONTENT_URL);
        if (next !== lastRaw) {
          const prev = lastRaw;
          const anchor = captureAnchor();
          lastRaw = next;
          renderAll(next);
          settleScroll(() =>
            live.caretLine != null
              ? scrollToSourceLine(live.caretLine)
              : scrollForEdit(prev, next, anchor)
          );
          save();
        }
      } catch (err) {
        console.warn("Live preview: render failed", err);
      }
      setTimeout(tick, POLL_MS);
    };
    setTimeout(tick, POLL_MS);
  }

  function previewHeadings() {
    return [...els.content.querySelectorAll("h2, h3")];
  }

  /** Scroll position as "N px below heading #i", so layout shifts above don't move it. */
  function captureAnchor() {
    const hs = previewHeadings();
    let index = -1;
    for (let i = 0; i < hs.length; i += 1) {
      if (hs[i].getBoundingClientRect().top <= 1) index = i;
      else break;
    }
    const base = index >= 0 ? hs[index].getBoundingClientRect().top + window.scrollY : 0;
    return { index, offset: window.scrollY - base };
  }

  function restoreAnchor(anchor) {
    const h = previewHeadings()[anchor.index];
    const base = h ? h.getBoundingClientRect().top + window.scrollY : 0;
    window.scrollTo(0, base + anchor.offset);
  }

  /** 0-based source line of every ##/### heading (same order as the rendered h2/h3). */
  function headingLines(raw) {
    const lines = raw.split(/\r?\n/);
    const out = [];
    let inFence = false;
    lines.forEach((l, i) => {
      if (/^\s*\`\`\`/.test(l)) inFence = !inFence;
      else if (!inFence && /^#{2,3}\s+\S/.test(l)) out.push(i);
    });
    return out;
  }

  /** Index of the heading that owns a source line (-1 = before any heading). */
  function headingIndexForLine(hl, line) {
    let index = -1;
    while (index + 1 < hl.length && hl[index + 1] <= line) index += 1;
    return index;
  }

  /** Index of the ##/### heading that owns the first changed line (-1 = before any heading). */
  function changedHeadingIndex(prevRaw, nextRaw) {
    const a = prevRaw.split(/\r?\n/);
    const b = nextRaw.split(/\r?\n/);
    let line = 0;
    while (line < a.length && line < b.length && a[line] === b[line]) line += 1;
    if (line >= b.length) line = b.length - 1; // deletion at the end
    return headingIndexForLine(headingLines(nextRaw), line);
  }

  /**
   * Caret sync: scroll so the spot matching a source line sits ~1/3 down the
   * viewport. Position inside a section is interpolated between its heading
   * and the next one.
   */
  function scrollToSourceLine(line) {
    const hl = headingLines(currentRaw);
    const hs = previewHeadings();
    const total = currentRaw.split(/\r?\n/).length;
    const i = headingIndexForLine(hl, line);
    const startEl = i >= 0 ? hs[i] : document.getElementById("top");
    const endEl = hs[i + 1];
    if (!startEl) return;

    const docY = (el) => el.getBoundingClientRect().top + window.scrollY;
    const fromLine = i >= 0 ? hl[i] : 0;
    const toLine = i + 1 < hl.length ? hl[i + 1] : total;
    const fromY = docY(startEl);
    const toY = endEl ? docY(endEl) : docY(els.content) + els.content.offsetHeight;
    const frac = toLine > fromLine ? Math.min(1, (line - fromLine) / (toLine - fromLine)) : 0;
    const y = fromY + frac * (toY - fromY);
    window.scrollTo(0, Math.max(0, y - window.innerHeight * 0.33));
  }

  /**
   * Polls the caret position published by the Rider LivePlugin script
   * (tools/caret-sync/plugin.kts). Silent when it isn't running.
   */
  const CARET_URL = "http://127.0.0.1:63399/caret";

  function caretMatchesThisPage(path) {
    const fileName = CONTENT_URL.split(/[?#]/)[0].split("/").pop();
    if (!fileName || !path.endsWith("/" + fileName)) return false;
    const urlDirs = location.pathname.split("/").filter(Boolean);
    if (urlDirs.length && /\.[a-z]+$/i.test(urlDirs[urlDirs.length - 1])) urlDirs.pop();
    if (!urlDirs.length) return true; // served from this folder's root
    const fileDirs = path.split("/").filter(Boolean);
    return fileDirs[fileDirs.length - 2] === urlDirs[urlDirs.length - 1];
  }

  function startCaretSync(live) {
    let lastSeq = null;
    let backoff = 0;
    const tick = async () => {
      let delay = 200;
      try {
        const res = await fetch(CARET_URL, { cache: "no-store" });
        const c = await res.json();
        backoff = 0;
        setBadge(true);
        if (c.seq !== lastSeq && caretMatchesThisPage(c.path || "")) {
          lastSeq = c.seq;
          live.caretLine = c.line;
          scrollToSourceLine(c.line);
        }
      } catch (_) {
        setBadge(false);
        backoff = Math.min(backoff + 1, 10);
        delay = 1000 * backoff; // script not running: back off quietly
      }
      setTimeout(tick, delay);
    };
    tick();
  }

  function scrollForEdit(prevRaw, nextRaw, anchor) {
    const hs = previewHeadings();
    const index = changedHeadingIndex(prevRaw, nextRaw);
    const start = index >= 0 ? hs[index] : document.getElementById("top");
    if (!start) return restoreAnchor(anchor);

    // Keep the reader's place if the edited section is already on screen.
    restoreAnchor(anchor);
    const next = hs[index + 1];
    const top = start.getBoundingClientRect().top;
    const bottom = next ? next.getBoundingClientRect().top : Infinity;
    if (bottom > 0 && top < window.innerHeight) return;

    window.scrollTo(0, top + window.scrollY - 16);
  }

  /**
   * Images/videos load after render and shift the layout, so re-apply the
   * scroll target as they load (for ~2.5 s), until the user scrolls on their own.
   */
  function settleScroll(apply) {
    apply();
    let active = true;
    const stop = () => { active = false; };
    ["wheel", "touchstart", "keydown", "mousedown"].forEach((t) =>
      window.addEventListener(t, stop, { once: true, passive: true })
    );
    const again = () => { if (active) apply(); };
    els.content.querySelectorAll("img, video").forEach((m) => {
      m.addEventListener("load", again, { once: true });
      m.addEventListener("loadedmetadata", again, { once: true });
    });
    requestAnimationFrame(again);
    setTimeout(stop, 2500);
  }

  startLivePreview(currentRaw);
})();
