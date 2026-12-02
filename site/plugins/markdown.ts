/**
 * Publish `docs/*.md` as pages of the site, at build time.
 *
 * The docs are markdown in the repo because that is where they are useful to
 * anyone with a checkout, and GitHub renders them for free. They were also
 * invisible to everybody else: the only doc the site served was the generated
 * API reference. So rather than move them into components — two copies of the
 * same prose, one of which goes stale — the site reads the files.
 *
 * This is the VitePress-shaped hole in a custom site, filled without adopting
 * a second design system: markdown in, `{ title, html, headings }` out, and
 * the site's own components draw the page around it.
 *
 * Everything happens in the Vite transform, so neither `marked` nor `shiki`
 * reaches the browser — the client gets a string of HTML that the SSG has
 * already put in the static file.
 */

import { readFile } from "node:fs/promises";
import path from "node:path";

import GithubSlugger from "github-slugger";
import { Marked, type Token, type Tokens } from "marked";
import markedAlert from "marked-alert";
import { createHighlighter, type Highlighter, type ThemeRegistration } from "shiki";
import type { Plugin } from "vite";

import { splitFrontmatter, type FmValue } from "./frontmatter";

/** Strip tags until none are left: one pass turns `<<b>script>` into `<script>`. */
function stripTags(html: string): string {
  let text = html;
  for (let prev = ""; prev !== text; ) {
    prev = text;
    text = text.replace(/<[^>]*>/g, "");
  }
  return text;
}

/**
 * Turn the entities `marked` writes back into characters, for text that goes
 * somewhere other than HTML. A heading's plain text is handed to React, which
 * escapes it again, so "can't" left as `can&#39;t` is printed that way in the
 * contents list and slugged to `can39t`. `&amp;` goes last so `&amp;lt;`
 * comes out as the `&lt;` the author wrote.
 */
function decodeEntities(text: string): string {
  return text
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");
}

/** A heading worth a line in the on-page contents. `h1` is the page title and
 *  `h4`+ is detail nobody navigates by, so the table is h2 and h3. */
export interface DocHeading {
  depth: 2 | 3;
  text: string;
  id: string;
}

/**
 * What a `?doc` module exports.
 *
 * `src/markdown.d.ts` declares the same shape ambiently, which types a static
 * `import * as doc from "./FOO.md?doc"`. It does not type an
 * `import.meta.glob` result — that comes back as `unknown` — so the blog's
 * post collection needs a real, importable type. This is it.
 */
export interface DocModule {
  title: string;
  html: string;
  headings: DocHeading[];
  frontmatter: Record<string, FmValue>;
}

const SUFFIX = "?doc";

/**
 * One markdown parser for every file, with GitHub's alert syntax
 * (`> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]`, `> [!CAUTION]`)
 * turned on, so a callout written for GitHub renders as one here too. The
 * renderer is passed per file, because headings and links need per-file state.
 */
const md = new Marked(markedAlert());

/**
 * The code theme is the site's own: every colour is a CSS variable, set for
 * the light and the dark theme in `src/docs/prose.css`. The stock theme it
 * replaces (github-dark) drew JSON keys and strings in two blues a shade
 * apart, and JSON is most of our code; this one gives keys, strings, numbers,
 * commands and flags a colour each. The scopes were read off Shiki's grammars
 * for the languages the docs use.
 */
const CODE_THEME: ThemeRegistration = {
  name: "mirli",
  type: "dark",
  colors: { "editor.foreground": "var(--code-fg)", "editor.background": "var(--code-bg)" },
  tokenColors: [
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: { foreground: "var(--code-comment)", fontStyle: "italic" },
    },
    {
      scope: ["punctuation", "meta.brace", "keyword.operator"],
      settings: { foreground: "var(--code-punct)" },
    },
    { scope: ["string", "string.quoted"], settings: { foreground: "var(--code-string)" } },
    {
      // JSON and YAML keys, TOML keys and section names, object keys.
      scope: [
        "support.type.property-name",
        "entity.name.tag",
        "variable.other.key",
        "entity.name.section",
        "meta.object-literal.key",
        "entity.other.attribute-name",
      ],
      settings: { foreground: "var(--code-key)" },
    },
    {
      scope: ["constant.numeric", "constant.language", "constant.character", "constant.other"],
      settings: { foreground: "var(--code-constant)" },
    },
    {
      // A shell command's name, a language keyword, a function.
      scope: [
        "keyword",
        "storage",
        "entity.name.command",
        "entity.name.function",
        "support.function",
        "support.function.builtin",
      ],
      settings: { foreground: "var(--code-keyword)" },
    },
    {
      scope: ["constant.other.option", "variable.parameter"],
      settings: { foreground: "var(--code-option)" },
    },
    {
      scope: ["variable", "variable.other", "support.variable"],
      settings: { foreground: "var(--code-variable)" },
    },
    {
      // A shell command's plain arguments (`model install audiocpp`) are
      // words, not strings: colouring them all as strings would make every
      // command look like a quotation.
      scope: ["string.unquoted.argument.shell"],
      settings: { foreground: "var(--code-fg)" },
    },
  ],
};

let highlighterPromise: Promise<Highlighter> | null = null;

function highlighter(): Promise<Highlighter> {
  highlighterPromise ??= createHighlighter({
    themes: [CODE_THEME],
    langs: ["bash", "powershell", "json", "yaml", "toml", "ini", "http", "python", "ts", "tsx", "js", "md"],
  });
  return highlighterPromise;
}

/** Language tags that appear in our docs but are not what Shiki calls them. */
const LANG_ALIASES: Record<string, string> = {
  sh: "bash",
  shell: "bash",
  console: "bash",
  zsh: "bash",
  ps1: "powershell",
  pwsh: "powershell",
  javascript: "js",
  typescript: "ts",
  jsonc: "json",
  yml: "yaml",
  "": "text",
};

/** What the bar over a block says when the block has no `title`. */
const LANG_LABELS: Record<string, string> = {
  bash: "Terminal",
  powershell: "PowerShell",
  json: "JSON",
  yaml: "YAML",
  toml: "TOML",
  ini: "INI",
  http: "HTTP",
  python: "Python",
  ts: "TypeScript",
  tsx: "TSX",
  js: "JavaScript",
  md: "Markdown",
  text: "",
};

/**
 * A fence's info string is a language and then any attributes:
 * `bash title="macOS / Linux"`. GitHub reads only the first word and shows
 * the block plainly, so the title costs nothing there.
 */
function parseInfo(info: string | undefined): { lang: string; title: string } {
  const raw = (info ?? "").trim();
  const word = (raw.split(/\s+/)[0] ?? "").toLowerCase();
  const lang = LANG_ALIASES[word] ?? word;
  const title = /title="([^"]*)"/.exec(raw)?.[1] ?? "";
  return { lang, title };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const COPY_BUTTON =
  '<button type="button" class="doc-copy" data-doc-copy aria-label="Copy code">Copy</button>';

/**
 * A code block as a card with a bar: a label on the left (the block's
 * `title`, else its language), a copy button on the right. The button works
 * through one delegated listener on the page (`src/docs/interactions.ts`).
 */
function renderCode(
  shiki: Highlighter,
  text: string,
  info: string | undefined,
  label?: string,
): string {
  const { lang, title } = parseInfo(info);
  let body: string;
  try {
    body = shiki.codeToHtml(text, { lang, theme: "mirli" });
  } catch {
    // An unknown language is a reason to show the code plainly, not to fail
    // the build over a fenced block.
    body = `<pre class="shiki"><code>${escapeHtml(text)}</code></pre>`;
  }
  const caption = label ?? (title || LANG_LABELS[lang] || "");
  return (
    `<figure class="doc-code" data-lang="${escapeHtml(lang)}">` +
    `<figcaption class="doc-code-bar"><span class="doc-code-title">${escapeHtml(caption)}</span>${COPY_BUTTON}</figcaption>` +
    body +
    "</figure>\n"
  );
}

/**
 * Two or more fenced blocks in a row, each with a `title`, are one choice
 * shown as tabs: the same step on macOS and on Windows, or the same config
 * for five MCP clients. On GitHub they stay stacked blocks and nothing is
 * lost. Picking a tab picks that label in every tab group on the page and is
 * remembered (`src/docs/interactions.ts`).
 */
function groupTabs(tokens: Token[], shiki: Highlighter, nextId: () => number): Token[] {
  const titled = (token: Token | undefined): token is Tokens.Code =>
    token?.type === "code" && parseInfo((token as Tokens.Code).lang).title !== "";
  const out: Token[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (!titled(token)) {
      // A tab group is often a step of a procedure: look inside list items
      // and quotes too.
      if (token.type === "list") {
        for (const item of (token as Tokens.List).items) item.tokens = groupTabs(item.tokens, shiki, nextId);
      } else if (token.type === "blockquote" || token.type === "alert") {
        const inner = token as Tokens.Blockquote;
        inner.tokens = groupTabs(inner.tokens, shiki, nextId);
      }
      out.push(token);
      continue;
    }
    const group: Tokens.Code[] = [token];
    let last = i;
    for (let j = i + 1; j < tokens.length; j++) {
      const next = tokens[j];
      if (next.type === "space") continue;
      if (!titled(next)) break;
      group.push(next);
      last = j;
    }
    if (group.length < 2) {
      out.push(token);
      continue;
    }
    const id = nextId();
    const tabs = group
      .map((code, n) => {
        const name = escapeHtml(parseInfo(code.lang).title);
        return (
          `<button type="button" role="tab" id="doc-tab-${id}-${n}" aria-controls="doc-panel-${id}-${n}"` +
          ` aria-selected="${n === 0}" tabindex="${n === 0 ? 0 : -1}" data-doc-tab="${name}">${name}</button>`
        );
      })
      .join("");
    const panels = group
      .map((code, n) => {
        const { lang } = parseInfo(code.lang);
        const hidden = n === 0 ? "" : " hidden";
        return (
          `<div class="doc-tabs-panel" role="tabpanel" id="doc-panel-${id}-${n}" aria-labelledby="doc-tab-${id}-${n}"${hidden}>` +
          renderCode(shiki, code.text, code.lang, LANG_LABELS[lang] ?? "") +
          "</div>"
        );
      })
      .join("");
    const html = `<div class="doc-tabs" data-doc-tabs><div class="doc-tabs-list" role="tablist">${tabs}</div>${panels}</div>\n`;
    out.push({ type: "html", block: true, pre: false, raw: "", text: html } as Tokens.HTML);
    i = last;
  }
  return out;
}

/**
 * Prefix a root-relative URL with the build's `base`, so `/blog/x.png` still
 * resolves when the site is served from `/soundbox/`. Full URLs, fragments,
 * relative paths and protocol-relative URLs are left alone. The rendered HTML
 * is a string the browser reads as-is, so this cannot be left to the router.
 */
function withBase(base: string, url: string): string {
  if (base === "/" || !url.startsWith("/") || url.startsWith("//") || url.startsWith(base)) return url;
  return base + url.slice(1);
}

/**
 * A root-relative link to a *page* gets the trailing slash the host serves it
 * at (`/docs/mcp` -> `/docs/mcp/`, `/docs/mcp#tools` -> `/docs/mcp/#tools`),
 * so a crawler following it is not 301'd. Files (`/blog/rss.xml`) and
 * anything not root-relative are left alone. The same rule as `pagePath` in
 * app/src/lib/asset-url.ts, which this Node-side plugin cannot import.
 */
function withSlash(url: string): string {
  const match = /^([^?#]*)(.*)$/.exec(url);
  const [pathname, rest] = [match?.[1] ?? url, match?.[2] ?? ""];
  if (!pathname.startsWith("/") || pathname.startsWith("//") || pathname.endsWith("/")) return url;
  if (/\.[a-z0-9]+$/i.test(pathname.slice(pathname.lastIndexOf("/")))) return url;
  return `${pathname}/${rest}`;
}

/** Where a doc that is not a page of the site can still be read. */
const GITHUB_DOCS = "https://github.com/HamSanders/soundbox/blob/main/docs";

/**
 * The docs that are pages, read from the imports in `src/docs/pages.ts` so the
 * two cannot disagree. A link to any other file in `docs/` (PRIVACY.md,
 * STREAMING.md, RELEASING.md) goes to GitHub: `/docs/streaming` is not a
 * route, and the docs route sends an unknown slug back to the index.
 */
async function docPageSlugs(root: string): Promise<Set<string>> {
  const registry = await readFile(path.join(root, "src/docs/pages.ts"), "utf8");
  const names = registry.matchAll(/docs\/([A-Z0-9_-]+)\.md\?doc/gi);
  return new Set([...names].map((match) => match[1].toLowerCase()));
}

function escapeAttr(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}

export function markdownDocs(): Plugin {
  let base = "/";
  let root = process.cwd();
  return {
    name: "soundbox:markdown-docs",
    configResolved(config) {
      base = config.base || "/";
      root = config.root;
    },
    async load(id) {
      if (!id.endsWith(SUFFIX)) return null;
      const file = id.slice(0, -SUFFIX.length);
      if (!file.endsWith(".md")) return null;

      const source = await readFile(file, "utf8");
      // Blog posts carry a frontmatter block; docs do not. Splitting
      // unconditionally costs one regex and means the plugin does not have to
      // know which kind of file it is looking at.
      const { data, body } = splitFrontmatter(source);
      this.addWatchFile(file);

      const shiki = await highlighter();
      const pages = await docPageSlugs(root);
      const slugger = new GithubSlugger();
      const headings: DocHeading[] = [];
      let title = "";

      const renderer = new md.Renderer();

      renderer.heading = ({ text, depth }) => {
        // The heading's own markdown, rendered — `**bold**` in a heading is
        // rare but a backticked identifier is not.
        const parsed = md.parseInline(text) as string;
        const plain = decodeEntities(stripTags(parsed));
        // The first `# Title` becomes the page's own header, drawn by the
        // route with the site's display type. Rendering it again at the top of
        // the prose would print the same words twice in two different sizes.
        if (depth === 1 && !title) {
          title = plain;
          return "";
        }
        const id = slugger.slug(plain);
        if (depth === 2 || depth === 3) headings.push({ depth, text: plain, id });
        // The anchor is the heading itself rather than a link beside it: a
        // `#` that only appears on hover is a link nobody on a touch screen
        // has ever found.
        return `<h${depth} id="${id}"><a class="doc-anchor" href="#${id}">${parsed}</a></h${depth}>\n`;
      };

      renderer.code = ({ text, lang }) => renderCode(shiki, text, lang);

      // Links between docs are written for GitHub — `./MCP.md` — and have to
      // become site URLs on the way out.
      renderer.link = ({ href, title: linkTitle, text: label }) => {
        const text = md.parseInline(label) as string;
        const local = /^\.?\/?([A-Z0-9_-]+)\.md(#.*)?$/i.exec(href ?? "");
        const to = !local
          ? withBase(base, withSlash(href))
          : pages.has(local[1].toLowerCase())
            ? withBase(base, withSlash(`/docs/${local[1].toLowerCase()}${local[2] ?? ""}`))
            : `${GITHUB_DOCS}/${local[1]}.md${local[2] ?? ""}`;
        const external = /^https?:/i.test(to ?? "");
        const attrs = external ? ' target="_blank" rel="noreferrer"' : "";
        return `<a href="${to}"${linkTitle ? ` title="${linkTitle}"` : ""}${attrs}>${text}</a>`;
      };

      // Images are written root-relative (`/blog/models-page.png`, served from
      // site/public) and need the base for the same reason links do. A docs
      // page writes its screenshots relative to `docs/` instead
      // (`../site/public/docs/studio/layout.webp`), which is the path that
      // works on GitHub; here that is the public file's own URL.
      renderer.image = ({ href, title: imageTitle, text: alt }) => {
        const publicPath = (href ?? "").replace(/^(?:\.\.\/)+site\/public\//, "/");
        const src = withBase(base, publicPath);
        // An `.mp4` written as an image is a clip, and the title slot carries
        // its poster: `![what it shows](/media/godot.mp4 "/media/posters/godot.jpg")`.
        // Click to play and `preload="none"`, as on the rest of the site:
        // every clip here is about sound, and a muted autoplay shows the
        // wrong half of it.
        if (/\.mp4$/i.test(publicPath)) {
          const poster = imageTitle ? ` poster="${escapeAttr(withBase(base, imageTitle))}"` : "";
          return `<video src="${escapeAttr(src)}"${poster} controls preload="none" playsinline aria-label="${escapeAttr(alt)}"></video>`;
        }
        const titleAttr = imageTitle ? ` title="${escapeAttr(imageTitle)}"` : "";
        return `<img src="${escapeAttr(src)}" alt="${escapeAttr(alt)}"${titleAttr} loading="lazy" decoding="async">`;
      };

      let tabGroups = 0;
      // `parse()` would run the extensions' token walkers (marked-alert turns a
      // `> [!NOTE]` quote into an alert there); lexing and parsing apart, to
      // group tabs in between, means running them here.
      const lexed = md.lexer(body);
      const walk = md.defaults.walkTokens;
      if (walk) md.walkTokens(lexed, walk);
      const tokens = groupTabs(lexed, shiki, () => tabGroups++);
      // The instance's own options carry the extensions' renderers; passing
      // only `{ renderer }` would drop them.
      const html = md.parser(tokens, { ...md.defaults, renderer }) as string;

      // A post may name its own title instead of opening with an `# H1`.
      if (!title && typeof data.title === "string") title = data.title;

      return `export const title = ${JSON.stringify(title)};
export const html = ${JSON.stringify(html)};
export const headings = ${JSON.stringify(headings)};
export const frontmatter = ${JSON.stringify(data)};
`;
    },
  };
}
