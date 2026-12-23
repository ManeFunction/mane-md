// Run: npm test (needs the marked dev dependency: npm ci).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

globalThis.marked = require("marked");
const ManeMD = require("../mane-md.js");

const ROOT = path.join(__dirname, "..");
const declared = new Set(["red", "green", "gold", "cyan", "purple"]);
const render = (md) => ManeMD.render(md, { isColorDeclared: (name) => declared.has(name) });

// Unknown colors print a warning by design; keep the test output clean.
console.warn = () => {};

test("frontmatter goes to meta, not to the page", () => {
  const { meta, html } = render("---\ntitle: Demo\nkicker: Review\nlede: \"Quoted\"\n---\nBody");
  assert.deepEqual(meta, { title: "Demo", kicker: "Review", lede: "Quoted" });
  assert.equal(html.trim(), "<p>Body</p>");
});

test("frontmatter keeps quotes that aren't a matching pair", () => {
  const { meta } = render("---\na: He said \"hi\"\nb: 'single'\nc: \"mixed'\n---\n");
  assert.deepEqual(meta, { a: 'He said "hi"', b: "single", c: "\"mixed'" });
});

test("# heading is dropped; ## and ### get unique ids", () => {
  const { html } = render("# Page\n## Intro\n### Intro\n## Café & tea");
  assert.ok(!html.includes("<h1"));
  assert.match(html, /<h2 id="intro">Intro<\/h2>/);
  assert.match(html, /<h3 id="intro-2">Intro<\/h3>/);
  assert.match(html, /<h2 id="cafe-tea">/);
});

test("heading ids never repeat and keep non-Latin words", () => {
  const ids = (md) => [...render(md).html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids("## Section 2\n## Section\n## Section"), ["section-2", "section", "section-3"]);
  assert.deepEqual(ids("## Section\n## Section\n## Section 2"), ["section", "section-2", "section-2-2"]);
  assert.deepEqual(ids("## Привет мир\n## Йод\n## Йод"), ["привет-мир", "йод", "йод-2"]);
});

test("outline lists the page headings with their source lines", () => {
  const md = "---\ntitle: x\n---\n## Intro\n\nSetext\n------\n\n~~~\n## not a heading\n~~~\n:::side\nA | a.png\n\n### Inside\n:::\n## {alert} Warn";
  const { outline } = render(md);
  assert.deepEqual(outline, [
    { level: 2, id: "intro", text: "Intro", alert: false, line: 3 },
    { level: 2, id: "setext", text: "Setext", alert: false, line: 5 },
    { level: 3, id: "inside", text: "Inside", alert: false, line: 14 },
    { level: 2, id: "warn", text: "Warn", alert: true, line: 16 },
  ]);
});

test("heading ids follow page order, also around blocks", () => {
  const ids = [...render("## Intro\n:::spoiler S\n## Intro\n:::").html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids, ["intro", "intro-2"]);
});

test("{alert} marks the heading", () => {
  const { html } = render("## {alert} Disclaimer\ntext");
  assert.match(html, /<h2 id="disclaimer" class="is-alert">Disclaimer<\/h2>/);
});

test("{alert} works on #### and lower, which stay out of the outline", () => {
  for (const level of [4, 5, 6]) {
    const { html, outline } = render(`${"#".repeat(level)} {alert} Risk\ntext`);
    assert.ok(html.includes(`<h${level} class="is-alert">Risk</h${level}>`), html);
    assert.deepEqual(outline, []);
  }
  assert.ok(render("#### Plain").html.includes("<h4>Plain</h4>"));
});

test("{{dim}} text becomes a dim span", () => {
  assert.match(render("a {{quiet}} b").html, /<span class="dim">quiet<\/span>/);
});

test("Mane MarkDown inside code stays literal", () => {
  const { html } = render("`{{x}}` and `:::row`\n\n```\n:::tree\n- a\n:::\n```");
  assert.ok(html.includes("<code>{{x}}</code>"));
  assert.ok(html.includes("<code>:::row</code>"));
  assert.ok(!html.includes("tree-view"));
  assert.ok(html.includes(":::tree\n- a\n:::"));
});

test(":::row builds a row, colored only by explicit {color} tokens", () => {
  const { html } = render(":::row\nSetup | a.png | one {gold}\nProblem | b.png | two\nFix | c.mp4 | three {#abc}\n:::");
  assert.match(html, /<div class="shot-row" data-cols="3">/);
  assert.ok(html.includes("--item-color: var(--color-gold)"));
  assert.equal(html.match(/has-color/g).length, 2);
  assert.ok(html.includes("--item-color: #abc"));
  assert.match(html, /<video class="shot-video" src="c.mp4"/);
  assert.ok(html.includes('<span class="shot-row-desc">two</span>'));
});

test("an unknown {color} name is ignored", () => {
  const { html } = render(":::row\nPlain | a.png | x {nope}\n:::");
  assert.ok(!html.includes("has-color"));
});

test(":::side puts the screenshot next to rendered text", () => {
  const { html } = render(":::side\nNow | tall.png {cyan}\n\nBody **bold**\n:::");
  assert.ok(html.includes('class="shot-side has-color" style="--item-color: var(--color-cyan)"'));
  assert.ok(html.includes("<strong>bold</strong>"));
});

test(":::side {left|right} picks the screenshot's side, left by default", () => {
  const side = (open) => render(`${open}\nNow | a.png {cyan}\n\ntext\n:::`).html;
  assert.ok(side(":::side {right}").includes('class="shot-side is-right has-color"'));
  assert.ok(side(":::side {left}").includes('class="shot-side has-color"'));
  assert.equal(side(":::side {left}"), side(":::side"));
});

test(":::tree nests list items", () => {
  const { html } = render(":::tree\n- Root\n  - Child {green}\n  - Other\n:::");
  assert.equal((html.match(/class="tree-node"/g) || []).length, 3);
  assert.ok(html.includes('<div class="tree-card has-color" style="--item-color: var(--color-green)">Child</div>'));
});

test(":::spoiler takes the title from the opening line or the first line", () => {
  assert.match(render(":::spoiler Hidden\nin *it*\n:::").html, /<summary class="spoiler-summary">Hidden<\/summary>/);
  assert.match(render(":::spoiler\nTitle here\nbody\n:::").html, /<summary class="spoiler-summary">Title here<\/summary>/);
  assert.match(render(":::spoiler\n- item\n:::").html, /<summary class="spoiler-summary">Details<\/summary>/);
});

test(":::video {loop} makes a sound player that replays", () => {
  const { html } = render(":::video {loop}\nTheme | v/t.mp4\n\nAbout it\n:::");
  assert.match(html, /<video class="shot-video-sound-el" src="v\/t.mp4" controls playsinline data-loop="1"/);
  assert.ok(html.includes('<div class="shot-video-sound-body"><p>About it</p></div>'));
});

test("spoiler and video bodies keep line breaks and spaces", () => {
  const spoiler = render(":::spoiler T\nfirst line\nsecond line\n\n**bold** *it*\n\n```\nline1\n\nline2\n```\n:::").html;
  assert.ok(spoiler.includes("first line\nsecond line"));
  assert.ok(spoiler.includes("<strong>bold</strong> <em>it</em>"));
  assert.ok(spoiler.includes("<pre><code>line1\n\nline2\n</code></pre>"));
  const video = render(":::video\nTheme | v/t.mp4\n\nwraps\nhere\n:::").html;
  assert.ok(video.includes("<p>wraps\nhere</p>"));
});

test(":::side survives blank lines in code and an empty label", () => {
  const code = render(":::side\nNow | a.png\n\n```\nx\n\ny\n```\n:::").html;
  assert.ok(code.includes("<pre><code>x\n\ny\n</code></pre>"));
  assert.ok(!code.includes("</code></pre></p>"));
  const unlabeled = render(":::side\n | a.png\n\nbody text\n:::").html;
  assert.ok(unlabeled.includes('<div class="shot-side-body"><p>body text</p>'));
  assert.ok(!unlabeled.includes("&lt;div"));
});

test("headings and images inside :::side and :::video bodies are rendered like the page", () => {
  const side = render("## Intro\n:::side\nNow | a.png\n\n## Inside\n![pic](b.png)\n:::").html;
  assert.match(side, /<h2 id="inside">Inside<\/h2>/);
  assert.match(side, /<figure class="shot">/);
  const video = render(":::video\nTheme | v/t.mp4\n\n### Notes\n:::").html;
  assert.match(video, /<h3 id="notes">Notes<\/h3>/);
});

test("render() can run inside another render() without sharing state", () => {
  const md = "`a` and `b`\n\n:::row\nX | a.png | d {cyan}\n:::";
  const nested = (name) => {
    ManeMD.render("`zzz` ![q](q.png)\n\n```\nnested\n```");
    return declared.has(name);
  };
  const { html } = ManeMD.render(md, { isColorDeclared: nested });
  assert.ok(html.includes("<code>a</code> and <code>b</code>"));
  assert.ok(!html.includes("zzz") && !html.includes("nested"));
  assert.ok(html.includes("--item-color: var(--color-cyan)"));
});

test("blocks nest; each ::: closes the innermost block", () => {
  const html = render(":::spoiler More\n:::row\nSetup | a.png | one\n:::\n\n:::side\nNow | b.png\n\n:::tree\n- Root\n:::\n:::\n:::\nafter").html;
  const spoiler = html.slice(html.indexOf("<details"), html.indexOf("</details>"));
  assert.ok(spoiler.includes('class="shot-row"'));
  assert.ok(spoiler.includes('class="shot-side'));
  assert.ok(spoiler.slice(spoiler.indexOf("shot-side-body")).includes('class="tree-view"'));
  assert.ok(!html.includes(":::"));
  assert.match(html, /<\/details>\s*<p>after<\/p>/);
});

test("unclosed or malformed blocks stay literal text", () => {
  assert.ok(render(":::row\nSetup | a.png").html.includes(":::row"));
  assert.ok(render(":::side\nno media here\n:::").html.includes(":::side"));
  assert.ok(render("text :::row\nSetup | a.png\n:::").html.includes("text :::row"));
});

test("an unknown {option} is ignored, not a reason to drop the block", () => {
  assert.ok(render(":::tree {wide}\n- Root\n:::").html.includes('class="tree-view"'));
});

test("labels and paths are escaped", () => {
  const { html } = render(':::row\n<b>x</b> | a.png?"q | d\n:::');
  assert.ok(html.includes("&lt;b&gt;x&lt;/b&gt;"));
  assert.ok(!html.includes('a.png?"q'));
});

test("the example renders", () => {
  const md = fs.readFileSync(path.join(ROOT, "example", "content.mane.md"), "utf8");
  const { meta, html } = render(md);
  assert.ok(meta.title);
  for (const cls of ["shot-row", "shot-side", "tree-view", "spoiler", "is-alert", "dim"]) {
    assert.ok(html.includes(cls), cls);
  }
});

test("versions agree: package.json, mane-md.js, mane-md-page.js, paper.css", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  assert.equal(ManeMD.version, pkg.version);
  for (const file of ["mane-md.js", "mane-md-page.js", "paper.css"]) {
    const text = fs.readFileSync(path.join(ROOT, file), "utf8");
    assert.ok(text.includes(`Mane MarkDown v${pkg.version} `), `${file} header`);
  }
});

test("the CDN marked matches the tested marked", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  const js = fs.readFileSync(path.join(ROOT, "mane-md.js"), "utf8");
  assert.ok(js.includes(`npm/marked@${pkg.devDependencies.marked}/`), "update MARKED_URL and MARKED_SRI together");
});
