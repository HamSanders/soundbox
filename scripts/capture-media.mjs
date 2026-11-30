#!/usr/bin/env node
/**
 * Re-shoot the product screenshots in `site/public/product/`.
 *
 *   node scripts/capture-media.mjs              # every shot
 *   node scripts/capture-media.mjs studio sfx   # only these
 *   node scripts/capture-media.mjs --out tmp/   # somewhere else
 *
 * It starts the app on its in-browser mock backend (no server, no GPU, no data
 * directory) with the demo fixture in `app/src/lib/mock-demo.ts`, drives it
 * with Playwright at one fixed viewport, and writes each shot as WebP beside
 * `manifest.json`, which records the commit and the day they were taken.
 *
 * The screenshots went stale once because taking them was manual. To change
 * what a shot shows, edit the fixture or the `SHOTS` table below and run this
 * again; do not hand-edit the images.
 *
 * First run on a machine: `npx playwright install chromium`.
 */

import { spawn, execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "playwright";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** CSS pixels. Shots are written at twice this (2400x1500). */
const VIEWPORT = { width: 1200, height: 750 };
const SCALE = 2;
const WEBP_QUALITY = 0.9;

/** The demo studio project's id, fixed in the fixture so it has a URL. */
const STUDIO = "#/studio/script/story-demo-trailer";

/* ------------------------------------------------------------- staging */

/** Start a sound in the bottom player, so the shot has a player with a real
 *  length in it, then hold it still: a clock that reads differently on every
 *  run would make every re-shoot a diff. */
async function play(page, name) {
  await page.getByRole("button", { name: `Play ${name}`, exact: true }).first().click();
  await page.getByRole("button", { name: "Pause", exact: true }).first().waitFor();
  await page.waitForTimeout(1500);
  await page.getByRole("button", { name: "Pause", exact: true }).first().click();
}

/** The Studio, framed so the whole arrangement is in the picture. */
async function frameStudio(page) {
  // Give the timeline the height its five lanes need: drag the divider
  // between it and the script up.
  const divider = page.getByRole("separator", { name: "Resize Script and Timeline" });
  const box = await divider.boundingBox();
  if (!box) throw new Error("The Script/Timeline divider is not on the page");
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 40, { steps: 4 });
  await page.mouse.move(x, y - 72, { steps: 4 });
  await page.mouse.up();

  // Two steps out: the half-minute trailer fits the lane width.
  const zoomOut = page.getByRole("button", { name: "Zoom out", exact: true });
  await zoomOut.click();
  await zoomOut.click();

  // The script lists every clip, and the first two are the music bed and the
  // rain. Scroll to the first spoken line: the words are the point of it.
  await page.getByText("They sealed the vault a hundred years ago.").first().evaluate((line) => {
    let scroller = line.parentElement;
    while (scroller && scroller.scrollHeight <= scroller.clientHeight + 1) scroller = scroller.parentElement;
    if (!scroller) return;
    const row = line.closest("li, [data-segment-id]") ?? line;
    scroller.scrollTop += row.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 4;
  });
  await page.mouse.move(4, 4);
}

/**
 * One row per image. `route` is the app's hash route; `theme` defaults to the
 * app's default (dark); `prepare` runs once the page has settled and gets the
 * page to the state worth photographing.
 *
 * `clip`, when set, returns the rectangle (CSS pixels) to keep.
 *
 * @type {{ name: string, route: string, theme?: "light" | "dark", jpeg?: boolean, prepare?: (page: import("playwright").Page) => Promise<void>, clip?: (page: import("playwright").Page) => Promise<{ x: number, y: number, width: number, height: number }> }[]}
 */
const SHOTS = [
  { name: "app-dashboard", route: "#/dashboard" },
  { name: "app-dashboard-light", route: "#/dashboard", theme: "light" },
  // Also as a JPEG: link previews and search engines read the Studio shot
  // (og:image, schema.org `screenshot`), and not all of them read WebP.
  { name: "app-studio", route: STUDIO, prepare: frameStudio, jpeg: true },
  { name: "app-sfx", route: "#/library/sfx" },
  { name: "app-music", route: "#/library/music", prepare: (page) => play(page, "Ember Run (main theme)") },
  { name: "app-library", route: "#/library", prepare: (page) => play(page, "Low Tide") },
  {
    name: "app-details",
    route: "#/library",
    prepare: async (page) => {
      await page.getByRole("button", { name: "Details for Rain on tin roof", exact: true }).first().click();
      await page.waitForTimeout(400);
      await play(page, "Rain on tin roof");
    },
  },
  { name: "app-voice-lab", route: "#/voice/lab" },
  {
    name: "app-models",
    route: "#/models",
    prepare: (page) => page.getByRole("button", { name: "Show packs", exact: true }).click(),
  },
  { name: "app-agents", route: "#/agents" },
  { name: "app-voice-new", route: "#/voice/new" },
  { name: "app-voice-clone", route: "#/voice/new/clone" },
  // docs: studio
  { name: "docs-studio-layout", route: STUDIO, prepare: studioLayout },
  {
    name: "docs-studio-panels-menu",
    route: STUDIO,
    prepare: async (page) => {
      await studioAssistantOn(page);
      await page.getByRole("button", { name: "Panels", exact: true }).click();
      await page.getByRole("menu").waitFor();
    },
    clip: (page) =>
      unionBox(page, [page.getByRole("menu"), page.locator("button", { hasText: "Export" })], 12),
  },
  {
    name: "docs-studio-timeline",
    route: STUDIO,
    prepare: async (page) => {
      await studioWideTimeline(page);
      await studioClip(page, "Mara: Reyes").click();
      await studioClip(page, "Captain Reyes: Then").click({ modifiers: ["Shift"] });
      await page.mouse.move(4, 4);
    },
    clip: (page) => studioLanesBox(page),
  },
  {
    name: "docs-studio-clip-menu",
    route: STUDIO,
    prepare: async (page) => {
      await studioWideTimeline(page);
      await studioClip(page, "Mara: Reyes").click({ button: "right" });
      await page.getByRole("button", { name: "Split at playhead" }).waitFor();
    },
    clip: (page) => studioLanesBox(page, page.locator("button", { hasText: /^Delete$/ })),
  },
  {
    name: "docs-studio-lane-menu",
    route: STUDIO,
    prepare: async (page) => {
      await studioWideTimeline(page);
      // An empty stretch of the Dialogue lane, past its last clip.
      const lane = await studioClip(page, "Captain Reyes: Mara!").boundingBox();
      await page.mouse.click(lane.x + lane.width + 60, lane.y + lane.height / 2, { button: "right" });
      await page.getByRole("button", { name: "Create voice line" }).waitFor();
    },
    clip: (page) => studioLanesBox(page, page.locator("button", { hasText: /^Add track$/ }).last()),
  },
  {
    name: "docs-studio-prompt",
    route: STUDIO,
    prepare: async (page) => {
      await page.keyboard.press("Control+p");
      await page.getByRole("button", { name: /Generate & insert/ }).first().waitFor();
      await studioWidenLeft(page);
    },
    clip: (page) => unionBox(page, [page.locator("[data-left-column]")], 0),
  },
  {
    name: "docs-studio-tracks",
    route: STUDIO,
    prepare: async (page) => {
      await studioWideTimeline(page);
      await page.getByRole("button", { name: "Solo track 1", exact: true }).click();
      await page.mouse.move(4, 4);
    },
    clip: async (page) => {
      const box = await studioLanesBox(page);
      return { ...box, width: Math.min(box.width, 620) };
    },
  },
  {
    name: "docs-studio-devices",
    route: STUDIO,
    prepare: async (page) => {
      await page.keyboard.press("Control+r");
      await page.keyboard.press("Control+f");
      const rack = page.locator('section[aria-label="Devices"]');
      await rack.waitFor();
      await rack.getByRole("button", { name: "Devices on Music bed" }).click();
      for (const device of ["Compressor", "Reverb"]) {
        await rack.getByRole("button", { name: /^Add a device to/ }).click();
        await page.getByRole("button", { name: new RegExp(`^${device}`) }).click();
      }
      await page.mouse.move(4, 4);
    },
    clip: (page) => unionBox(page, [page.locator('section[aria-label="Devices"]')], 0),
  },
  {
    name: "docs-studio-midi",
    route: STUDIO,
    prepare: async (page) => {
      await studioMidiTake(page);
      await page.mouse.move(4, 4);
    },
    clip: (page) => unionBox(page, [page.locator('section[aria-label="MIDI"]')], 0),
  },
  {
    name: "docs-studio-midi-mapping",
    route: STUDIO,
    prepare: async (page) => {
      await studioMidiTake(page);
      await page.locator('section[aria-label="MIDI"]').getByRole("button", { name: "Mapping", exact: true }).click();
      await page.mouse.move(4, 4);
    },
    clip: (page) => unionBox(page, [page.locator('section[aria-label="MIDI"]')], 0),
  },
  {
    name: "docs-studio-piano-roll",
    route: STUDIO,
    prepare: async (page) => {
      await studioMidiTake(page);
      await page.keyboard.press("Control+n");
      await page.keyboard.press("Control+o");
      const roll = page.locator('section[aria-label="Piano roll"]');
      await roll.waitFor();
      await roll.locator('[aria-label^="G4,"]').first().evaluate((n) => n.scrollIntoView({ block: "center" }));
      await page.mouse.move(4, 4);
    },
    clip: (page) => unionBox(page, [page.locator('section[aria-label="Piano roll"]')], 0),
  },
  {
    name: "docs-studio-samples",
    route: STUDIO,
    prepare: async (page) => {
      await studioMidiTake(page);
      await page.locator('section[aria-label="MIDI"]').getByRole("button", { name: "Samples", exact: true }).click();
      await page.getByRole("dialog").waitFor();
    },
    clip: (page) => unionBox(page, [page.getByRole("dialog")], 4),
  },
  {
    name: "docs-studio-chat",
    route: STUDIO,
    prepare: async (page) => {
      await studioAssistantOn(page);
      await studioWidenLeft(page);
      const box = page.getByRole("textbox", { name: "Message the studio assistant" });
      await box.fill("mute 1 and 3");
      await box.press("Enter");
      await page.waitForTimeout(1500);
      await studioClip(page, "Mara: Run.").click();
      await box.fill("delete the selected clip");
      await box.press("Enter");
      await page.getByRole("button", { name: /^Apply \d+ edit/ }).waitFor();
      // The mock's planner labels its own summaries; the real one does not.
      await page.evaluate(() => {
        const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = walk.nextNode(); n; n = walk.nextNode()) {
          if (n.nodeValue?.startsWith("Mock: ")) n.nodeValue = n.nodeValue.slice(6);
        }
      });
      await page.mouse.move(4, 4);
    },
    clip: (page) => unionBox(page, [page.locator("[data-left-column]")], 0),
  },
  {
    name: "docs-studio-export",
    route: STUDIO,
    // The header only: the mock's export hands back an existing sound, so
    // the result card would carry the wrong name.
    prepare: async (page) => {
      await page.locator("button", { hasText: "Export" }).evaluate((b) => {
        b.style.outline = "3px solid #f5c542";
        b.style.outlineOffset = "3px";
      });
      await page.mouse.move(4, 4);
    },
    clip: async () => ({ x: 600, y: 0, width: 600, height: 130 }),
  },
  {
    name: "docs-studio-shortcuts",
    route: STUDIO,
    prepare: async (page) => {
      await page.mouse.click(600, 20);
      await page.keyboard.press("Shift+Slash");
      await page.getByRole("dialog").waitFor();
    },
    clip: (page) => unionBox(page, [page.getByRole("dialog")], 12),
  },
  {
    name: "docs-studio-new",
    route: "#/studio",
    prepare: async (page) => {
      await page.getByRole("button", { name: "New", exact: true }).first().click();
      await page.getByRole("dialog").waitFor();
    },
    clip: (page) => unionBox(page, [page.getByRole("dialog")], 4),
  },
  {
    name: "docs-studio-script",
    route: STUDIO,
    prepare: async (page) => {
      // Type "/" at the end of a line: the voice menu opens under it.
      const line = page.locator('section[aria-label="Script"] textarea').nth(2);
      await line.click();
      await line.press("End");
      await line.type("/");
      await page.waitForTimeout(400);
    },
    clip: (page) => unionBox(page, [page.locator('section[aria-label="Script"]')], 0),
  },
  {
    name: "docs-studio-paste",
    route: STUDIO,
    prepare: async (page) => {
      const script = page.locator('section[aria-label="Script"]');
      await script.getByRole("button", { name: "Paste a script" }).click();
      await page
        .getByRole("textbox", { name: "Script or passage to turn into lines" })
        .fill(
          [
            "MARA: The vault door is open.",
            "REYES: Then someone opened it.",
            "MARA: We should go.",
            "REYES: Not before we see what got out.",
          ].join("\n"),
        );
      await page.waitForTimeout(400);
    },
    clip: (page) => unionBox(page, [page.locator('section[aria-label="Script"]')], 0),
  },
  {
    name: "docs-studio-stems",
    route: "#/library",
    prepare: async (page) => {
      await page.getByRole("button", { name: "More actions for Ember Run (main theme)" }).first().click();
      await page.getByRole("menuitem", { name: "Split and open in Studio…" }).click();
      await page.getByRole("dialog").waitFor();
      // Keep vocals and drums, so the "what about the rest" choice shows.
      const dialog = page.getByRole("dialog");
      // The four stem buttons, in order: vocals, drums, bass, other.
      await dialog.locator("button[aria-pressed]").nth(2).click();
      await dialog.locator("button[aria-pressed]").nth(3).click();
      await page.waitForTimeout(300);
    },
    clip: (page) => unionBox(page, [page.getByRole("dialog")], 4),
  },
];

/* ------------------------------------------------------- docs: studio */

/** The union of some elements' boxes, padded and kept inside the viewport. */
async function unionBox(page, locators, pad = 8) {
  const boxes = [];
  for (const l of locators) {
    const b = await l.first().boundingBox();
    if (b) boxes.push(b);
  }
  if (!boxes.length) throw new Error("Nothing to clip to");
  const x0 = Math.max(0, Math.min(...boxes.map((b) => b.x)) - pad);
  const y0 = Math.max(0, Math.min(...boxes.map((b) => b.y)) - pad);
  const x1 = Math.min(VIEWPORT.width, Math.max(...boxes.map((b) => b.x + b.width)) + pad);
  const y1 = Math.min(VIEWPORT.height, Math.max(...boxes.map((b) => b.y + b.height)) + pad);
  return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
}

/** A clip on the timeline, by the start of its label ("Speaker: words"). */
function studioClip(page, label) {
  return page.locator(`section[aria-label="Timeline"] [aria-label^="${label}"]`).first();
}

/** The mock starts with the prompt assistant off, so there is no Chat panel.
 *  Turn it on in the mock itself, then leave and come back once the cached
 *  status has gone stale (ten seconds) so the studio asks again. */
async function studioAssistantOn(page) {
  await page.evaluate(async () => {
    const mock = await import("/src/lib/mock.ts");
    await mock.mockApi.updateSettings({ llm_mode: "managed" });
  });
  const route = await page.evaluate(() => location.hash);
  await page.evaluate(() => (location.hash = "#/dashboard"));
  await page.waitForTimeout(10_500);
  await page.evaluate((r) => (location.hash = r), route);
  await page.getByRole("textbox", { name: "Message the studio assistant" }).waitFor();
  await settle(page, 600);
}

/** Script closed and two zoom steps out: the whole trailer across the lanes. */
async function studioWideTimeline(page) {
  await page.keyboard.press("Control+r");
  const zoomOut = page.getByRole("button", { name: "Zoom out", exact: true }).first();
  await zoomOut.click();
  await zoomOut.click();
  await page.waitForTimeout(300);
}

/** The whole studio, with numbered badges for the overview's legend. */
async function studioLayout(page) {
  await studioAssistantOn(page);
  await frameStudio(page);
  await page.evaluate(() => {
    const marks = [
      ["[data-left-column]", 1, "Chat"],
      ['section[aria-label="Script"]', 2, "Script"],
      ['section[aria-label="Timeline"]', 3, "Timeline"],
      ['section[aria-label="Library"]', 4, "Library"],
    ];
    const buttons = [
      ["Export", 5, "left"],
      ["Panels", 6, "right"],
    ];
    const badge = (x, y, n) => {
      const el = document.createElement("div");
      el.textContent = String(n);
      Object.assign(el.style, {
        position: "fixed",
        left: `${x}px`,
        top: `${y}px`,
        width: "24px",
        height: "24px",
        borderRadius: "999px",
        background: "#f5c542",
        color: "#111",
        font: "700 14px/24px system-ui, sans-serif",
        textAlign: "center",
        zIndex: "9999",
        boxShadow: "0 0 0 2px #111",
      });
      document.body.appendChild(el);
    };
    // Each panel's badge sits just after its title ("Script 14 lines").
    for (const [sel, n, label] of marks) {
      const root = document.querySelector(sel);
      const title = root
        ? [...root.querySelectorAll("*")].find((e) =>
            [...e.childNodes].some((c) => c.nodeType === 3 && c.nodeValue.trim() === label),
          )
        : null;
      if (!title) continue;
      let r = title.getBoundingClientRect();
      const count = title.nextElementSibling;
      if (count && /lines?$/.test(count.textContent.trim())) r = count.getBoundingClientRect();
      badge(r.right + 8, r.y + r.height / 2 - 12, n);
    }
    for (const [name, n, side] of buttons) {
      const b = [...document.querySelectorAll("button")].find((e) => e.textContent?.trim() === name);
      const r = b?.getBoundingClientRect();
      if (r) badge(side === "left" ? r.x - 14 : r.right - 10, r.y - 8, n);
    }
  });
}

/** A short phrase as a Standard MIDI File: format 0, one track, 120 BPM. */
function studioPhraseMid() {
  const tpq = 480;
  // [note, start in eighths, length in eighths]
  const phrase = [
    [64, 0, 1], [67, 1, 1], [71, 2, 2], [69, 4, 1], [67, 5, 1], [64, 6, 2],
    [62, 8, 1], [64, 9, 1], [67, 10, 2], [66, 12, 1], [62, 13, 1], [64, 14, 4],
    [52, 0, 8], [55, 0, 8], [50, 8, 8], [54, 8, 8],
  ];
  const events = [];
  for (const [note, at, len] of phrase) {
    events.push([at * (tpq / 2), 0x90, note, 90]);
    events.push([(at + len) * (tpq / 2) - 10, 0x80, note, 0]);
  }
  events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const vlq = (n) => {
    const out = [n & 0x7f];
    while ((n >>= 7)) out.unshift((n & 0x7f) | 0x80);
    return out;
  };
  const body = [];
  let last = 0;
  for (const [t, status, note, vel] of events) {
    body.push(...vlq(t - last), status, note, vel);
    last = t;
  }
  body.push(0, 0xff, 0x2f, 0);
  const u32 = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
  return Buffer.from([
    ...Buffer.from("MThd"), ...u32(6), 0, 0, 0, 1, (tpq >> 8) & 255, tpq & 255,
    ...Buffer.from("MTrk"), ...u32(body.length), ...body,
  ]);
}

/** Script and Library closed, the MIDI panel open with a phrase imported. */
async function studioMidiTake(page) {
  await page.keyboard.press("Control+r");
  await page.keyboard.press("Control+b");
  await page.keyboard.press("Control+n");
  const midi = page.locator('section[aria-label="MIDI"]');
  await midi.waitFor();
  await midi.locator('input[type="file"]').setInputFiles({
    name: "phrase.mid",
    mimeType: "audio/midi",
    buffer: studioPhraseMid(),
  });
  // Give the panels below the timeline the height, and let the import toast go.
  await page.getByRole("button", { name: "Collapse Timeline", exact: true }).click();
  await page.locator("[data-sonner-toast]").first().waitFor({ state: "detached", timeout: 15_000 });
  await page.waitForTimeout(400);
}

/** The timeline from its header down to the Add track row, plus anything
 *  open over it (a menu). */
async function studioLanesBox(page, extra) {
  const section = page.locator('section[aria-label="Timeline"]');
  const add = section.locator("button", { hasText: /^Add track$/ }).first();
  const top = await section.boundingBox();
  const row = await add.boundingBox();
  let box = { x: top.x, y: top.y, width: top.width, height: row.y + row.height + 16 - top.y };
  if (extra) {
    const e = await extra.first().boundingBox();
    if (e) box = { ...box, height: Math.max(box.height, e.y + e.height + 12 - top.y) };
  }
  return box;
}

/** Drag the left column wider, so a form or a thread has room to read. */
async function studioWidenLeft(page) {
  const handle = await page.getByRole("separator", { name: "Resize the left panels" }).boundingBox();
  const x = handle.x + handle.width / 2;
  const y = handle.y + handle.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 120, y, { steps: 4 });
  await page.mouse.move(x + 220, y, { steps: 4 });
  await page.mouse.up();
  await page.waitForTimeout(300);
}

/* ------------------------------------------------------------------ args */

const args = process.argv.slice(2);
let outDir = path.join(ROOT, "site", "public", "product");
const only = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--out") outDir = path.resolve(args[++i]);
  else only.push(args[i].replace(/^app-/, ""));
}
const shots = only.length
  ? SHOTS.filter((s) => only.includes(s.name.replace(/^app-/, "")))
  : SHOTS;
if (shots.length === 0) {
  console.error(`No shot named ${only.join(", ")}. Known: ${SHOTS.map((s) => s.name).join(", ")}`);
  process.exit(1);
}

/* ------------------------------------------------------------ dev server */

function freePort() {
  return new Promise((resolve, reject) => {
    const srv = createServer();
    srv.once("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

async function waitFor(url, ms = 60_000) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Vite did not answer at ${url} within ${ms / 1000}s`);
}

function startVite(port) {
  // Vite's own entry point, run by this Node: no shell, so there is exactly
  // one process to stop afterwards on every platform.
  const vite = path.join(ROOT, "node_modules", "vite", "bin", "vite.js");
  return spawn(
    process.execPath,
    [vite, "--port", String(port), "--strictPort", "--host", "127.0.0.1"],
    {
      cwd: path.join(ROOT, "app"),
      env: { ...process.env, VITE_MOCK: "1", VITE_MOCK_FIXTURE: "demo" },
      stdio: ["ignore", "ignore", "inherit"],
    },
  );
}

/* --------------------------------------------------------------- capture */

/** Let the page finish: queries answered, lazy route loaded, fonts in,
 *  waveforms drawn. The mock answers in tens of milliseconds, so a short
 *  quiet period is enough and a fixed sleep is the honest way to say it. */
async function settle(page, ms = 1200) {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  // The mock renders every seed sound's audio before it answers the first
  // list, which on a cold start outlasts any sleep worth having. A loading
  // placeholder still on the page means the shot is not ready.
  await page.waitForFunction(() => !document.querySelector('[data-slot="skeleton"]'), null, {
    timeout: 60_000,
  });
  await page.waitForTimeout(ms);
}

/** PNG in, WebP out, encoded by the browser so the script needs no image
 *  library of its own. */
async function toWebp(encoder, png) {
  const dataUrl = await encoder.evaluate(
    async ({ b64, quality }) => {
      const blob = await (await fetch(`data:image/png;base64,${b64}`)).blob();
      const bitmap = await createImageBitmap(blob);
      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      canvas.getContext("2d").drawImage(bitmap, 0, 0);
      return canvas.toDataURL("image/webp", quality);
    },
    { b64: png.toString("base64"), quality: WEBP_QUALITY },
  );
  return Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");
}

function git(...a) {
  try {
    return execFileSync("git", a, { cwd: ROOT, encoding: "utf8" }).trim();
  } catch {
    return null;
  }
}

const port = await freePort();
const base = `http://127.0.0.1:${port}/`;
const vite = startVite(port);
let browser;
try {
  await waitFor(base);
  browser = await chromium.launch();
  mkdirSync(outDir, { recursive: true });

  const encoder = await (await browser.newContext()).newPage();
  await encoder.goto("about:blank");

  const written = [];
  for (const shot of shots) {
    // A context per shot: the mock keeps its state in the page, so every shot
    // starts from the same fixture whatever the one before it clicked.
    const context = await browser.newContext({
      viewport: VIEWPORT,
      deviceScaleFactor: SCALE,
      colorScheme: shot.theme ?? "dark",
      reducedMotion: "reduce",
    });
    // next-themes reads this key before first paint.
    await context.addInitScript((theme) => {
      try {
        localStorage.setItem("theme", theme);
      } catch {
        /* storage blocked: the default theme is the dark one anyway */
      }
    }, shot.theme ?? "dark");
    const page = await context.newPage();
    page.on("pageerror", (err) => console.warn(`  [${shot.name}] page error: ${err.message}`));
    await page.goto(base + shot.route);
    await settle(page);
    if (shot.prepare) {
      await shot.prepare(page);
      await settle(page, 600);
    }
    const file = `${shot.name}.webp`;
    // `clip` crops the shot to the part of the page that matters.
    const clip = shot.clip ? await shot.clip(page) : undefined;
    writeFileSync(path.join(outDir, file), await toWebp(encoder, await page.screenshot({ type: "png", clip })));
    written.push({ file, route: shot.route, theme: shot.theme ?? "dark" });
    console.log(`  ${file}`);
    if (shot.jpeg) {
      // At CSS size (1200x750): a preview card never shows more than that.
      const jpeg = `${shot.name}.jpg`;
      writeFileSync(
        path.join(outDir, jpeg),
        await page.screenshot({ type: "jpeg", quality: 88, scale: "css" }),
      );
      written.push({ file: jpeg, route: shot.route, theme: shot.theme ?? "dark" });
      console.log(`  ${jpeg}`);
    }
    await context.close();
  }

  // Only a full run describes the folder; a partial one would leave a
  // manifest that names a commit most of the images were not taken at.
  if (!only.length) {
    const manifest = {
      generated_by: "scripts/capture-media.mjs",
      captured_on: new Date().toISOString().slice(0, 10),
      // The commit the app was at. Pull requests here are squash-merged, so
      // on main this names the pull request's own commit, not one in history.
      commit: git("rev-parse", "HEAD"),
      // True when the working tree had changes the commit does not record:
      // normal for the run that is about to be committed with its fixture.
      uncommitted_changes: Boolean(git("status", "--porcelain", "--", "app", "scripts")),
      backend: "in-browser mock (VITE_MOCK=1) with the demo fixture, app/src/lib/mock-demo.ts",
      viewport: { ...VIEWPORT, device_scale_factor: SCALE },
      browser: `chromium ${browser.version()}`,
      shots: written,
    };
    writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
    console.log("  manifest.json");
  }
} finally {
  await browser?.close();
  vite.kill();
}
