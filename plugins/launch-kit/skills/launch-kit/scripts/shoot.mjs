#!/usr/bin/env node
// Screenshot or record any web page: PNG, animated GIF or MP4. Zero npm dependencies:
// headless Chrome over the DevTools Protocol with Node's built-in WebSocket (Node >= 22),
// GIF/MP4 frames assembled with ffmpeg.
//
//   node shoot.mjs <file.html | url> <out.png | out.gif | out.mp4 | out-dir/> [options]
//
//   node shoot.mjs og-card.html site/og.png --preset og          # one social card
//   node shoot.mjs og-card.html social/ --preset all             # every social size into social/
//   node shoot.mjs site/index.html shots/home.png --width 390 --height 844 --scale 3 --full   # phone, full page
//   node shoot.mjs http://localhost:3000 demo.gif --seconds 8     # 8 s of a live page (CSS/JS animation)
//   node shoot.mjs site/index.html tour.mp4 --scroll --seconds 12 --width 1280 --height 800   # scroll-through video
//   node shoot.mjs site/index.html --check                       # launch audit at 390 and 1280 px, exit 1 on problems
//
// Options:
//   --preset P    og | github | x | square | portrait | x-banner | linkedin-banner | avatar | all
//   --width N --height N   viewport in CSS px (default 1200x750, or the preset's size)
//   --scale N     device pixel ratio (PNGs default 2 for presets, else 1; GIF/MP4 default 1 — use 2 for sharp phone video)
//   --full        PNG of the whole page height, not just the viewport
//   --seconds N   GIF/MP4 length (default 6)
//   --fps N       GIF/MP4 frame rate (default 12 for GIF, 30 for MP4)
//   --scroll      scroll from top to bottom over the recording
//   --wait N      seconds to wait after load before capturing (default 1)
//   --theme T     light | dark: emulated prefers-color-scheme (default: light)
//   Deterministic recording: if the page defines window.__shootSeek(ms), it is called before every frame with
//   the frame's time, so animation timing in the GIF/MP4 is exact however slow the capture is.
//   --eval JS     run this JavaScript in the page after load (click a tab, start a demo, ...)
//   --check       no output file: audit the page at phone and desktop width (leftover {{PLACEHOLDERS}},
//                 horizontal overflow, images without alt, text under 12px, tap targets under 24px,
//                 relative og:image, missing title/description/lang, JS errors)
// Env: CHROME=/path/to/chrome, FFMPEG=/path/to/ffmpeg.

import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, existsSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, extname } from "node:path";
import { pathToFileURL } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";

const PRESETS = {
  og: [1200, 630],               // og:image, LinkedIn/X/Slack link previews
  github: [1280, 640],           // GitHub repo social preview (Settings > General, web UI only)
  x: [1600, 900],                // X / Twitter in-feed image
  square: [1080, 1080],          // Instagram, LinkedIn square
  portrait: [1080, 1350],        // LinkedIn / Instagram feed, takes the most screen
  "x-banner": [1500, 500],       // X profile header
  "linkedin-banner": [1584, 396],// LinkedIn profile / page cover
  avatar: [512, 512],            // org / profile picture
};

const args = process.argv.slice(2);
const flags = new Set(["--full", "--scroll"]);
const pos = args.filter((a, i) => !a.startsWith("--") && !(args[i - 1]?.startsWith("--") && !flags.has(args[i - 1])));
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i < 0 ? d : args[i + 1]; };
const has = (k) => args.includes(`--${k}`);
const CHECK = has("check");
const [input, out] = pos;
if (!input || (!out && !CHECK)) {
  console.error("usage: node shoot.mjs <file.html | url> <out.png | out.gif | out.mp4 | dir/> [--preset og|all] [--width W --height H] [--seconds N]");
  process.exit(1);
}
const preset = opt("preset");
if (preset && preset !== "all" && !PRESETS[preset]) { console.error(`unknown preset ${preset}: ${Object.keys(PRESETS).join(", ")}, all`); process.exit(1); }
const jobs = CHECK ? [{ w: 390, h: 844, check: true }, { w: 1280, h: 800, check: true }]
  : preset === "all"
  ? Object.entries(PRESETS).map(([name, [w, h]]) => ({ w, h, out: join(out, `${name}.png`) }))
  : [{ ...(preset ? { w: PRESETS[preset][0], h: PRESETS[preset][1] } : { w: +opt("width", 1200), h: +opt("height", 750) }), out }];
if (preset === "all") mkdirSync(out, { recursive: true });

const SCALE = +opt("scale", preset ? 2 : 1), THEME = opt("theme", "light"), WAIT = +opt("wait", 1) * 1000;
const SECONDS = +opt("seconds", 6), EVAL = opt("eval");
const chromeCandidates = [process.env.CHROME, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"];
const CHROME = chromeCandidates.find((p) => p && existsSync(p));
if (!CHROME) { console.error("Chrome not found. Install Google Chrome or set CHROME=/path/to/chrome"); process.exit(1); }
const FFMPEG = process.env.FFMPEG || (existsSync("/opt/homebrew/bin/ffmpeg") ? "/opt/homebrew/bin/ffmpeg" : "ffmpeg");
const url = /^(https?|file):/.test(input) ? input : pathToFileURL(resolve(input)).href;

// Runs inside the page; returns a list of human-readable problems.
const AUDIT = `(() => {
  const out = [], W = document.documentElement.clientWidth;
  const left = document.documentElement.outerHTML.match(/\\{\\{[A-Z0-9_]+\\}\\}/g);
  if (left) out.push("unfilled placeholders: " + [...new Set(left)].join(" "));
  if (document.documentElement.scrollWidth > W + 1) {
    const wide = [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > W + 1 && !e.closest("[style*=overflow], pre, .scroll"))
      .slice(0, 3).map((e) => e.tagName.toLowerCase() + (e.className ? "." + String(e.className).split(" ")[0] : ""));
    out.push("page scrolls sideways (" + document.documentElement.scrollWidth + "px > " + W + "px): " + wide.join(", "));
  }
  for (const i of document.images) if (!i.hasAttribute("alt")) out.push("img without alt: " + i.getAttribute("src"));
  for (const i of document.images) if (i.complete && !i.naturalWidth) out.push("broken image: " + i.getAttribute("src"));
  const small = [...document.querySelectorAll("body *")].filter((e) => e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
    && e.getClientRects().length && parseFloat(getComputedStyle(e).fontSize) < 12);
  if (small.length) out.push(small.length + " text element(s) under 12px, e.g. " + small[0].tagName.toLowerCase() + ': "' + small[0].textContent.trim().slice(0, 30) + '"');
  const taps = [...document.querySelectorAll("a, button, input, select, summary")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height && (r.width < 24 || r.height < 24) && !e.closest("p, li, figcaption, td"); });
  if (taps.length) out.push(taps.length + " tap target(s) under 24px, e.g. " + (taps[0].textContent.trim() || taps[0].getAttribute("aria-label") || taps[0].tagName).slice(0, 30));
  const og = document.querySelector('meta[property="og:image"]');
  if (!og) out.push("no og:image"); else if (!/^https:\\/\\//.test(og.content)) out.push("og:image must be an absolute https URL: " + og.content);
  if (!document.title) out.push("no <title>");
  if (!document.querySelector('meta[name="description"]')) out.push("no meta description");
  if (!document.documentElement.lang) out.push("no lang on <html>");
  if (document.querySelectorAll("h1").length !== 1) out.push(document.querySelectorAll("h1").length + " h1 elements (want 1)");
  return out;
})()`;

const tmp = mkdtempSync(join(tmpdir(), "shoot-"));
const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${join(tmp, "profile")}`,
  "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "--mute-audio", "about:blank"], { stdio: "ignore" });
const exited = new Promise((ok) => chrome.on("exit", ok));

try {
  const portFile = join(tmp, "profile", "DevToolsActivePort");
  for (let i = 0; !existsSync(portFile) || !readFileSync(portFile, "utf8").includes("\n"); i++) {
    if (i > 150) throw new Error(`Chrome did not start: ${CHROME}`);
    await sleep(100);
  }
  const port = readFileSync(portFile, "utf8").split("\n")[0];
  const target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page");
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((ok, fail) => { ws.onopen = ok; ws.onerror = fail; });
  let seq = 0;
  const pending = new Map(), waiters = [];
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) {
      const { ok, fail } = pending.get(msg.id); pending.delete(msg.id);
      msg.error ? fail(new Error(msg.error.message)) : ok(msg.result);
    } else if (msg.method) waiters.filter((w) => w.method === msg.method).forEach((w) => w.ok(msg.params));
  };
  const cdp = (method, params = {}) => new Promise((ok, fail) => {
    const id = ++seq; pending.set(id, { ok, fail }); ws.send(JSON.stringify({ id, method, params }));
  });
  const once = (method) => new Promise((ok) => waiters.push({ method, ok }));
  const js = async (expression) => {
    const r = await cdp("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(`page JS error: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`);
    return r.result.value;
  };
  await cdp("Page.enable");
  await cdp("Runtime.enable");
  const jsErrors = [];
  waiters.push({ method: "Runtime.exceptionThrown", ok: (p) => jsErrors.push(p.exceptionDetails.exception?.description || p.exceptionDetails.text) });
  let problems = 0;
  await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: THEME }] });

  for (const job of jobs) {
    const kind = job.check ? ".png" : extname(job.out).toLowerCase();
    const still = kind === ".png" || kind === ".jpg" || kind === ".jpeg";
    await cdp("Emulation.setDeviceMetricsOverride", { width: job.w, height: job.h, deviceScaleFactor: still ? SCALE : +opt("scale", 1), mobile: job.w < 600 });
    const loaded = once("Page.loadEventFired");
    await cdp("Page.navigate", { url });
    await loaded;
    await js("document.fonts.ready.then(() => true)");
    if (EVAL) await js(EVAL);
    await sleep(WAIT);

    if (job.check) {
      const found = await js(AUDIT);
      found.push(...jsErrors.splice(0).map((e) => `JS error: ${e.split("\\n")[0]}`));
      problems += found.length;
      console.log(`${job.w}px: ${found.length ? found.length + " problem(s)" : "ok"}`);
      for (const f of [...new Set(found)]) console.log(`  - ${f}`);
      continue;
    }
    if (still) {
      const format = kind === ".png" ? "png" : "jpeg";
      const params = { format, ...(format === "jpeg" ? { quality: 88 } : {}) };
      if (has("full")) {
        const h = await js("Math.ceil(document.documentElement.scrollHeight)");
        Object.assign(params, { captureBeyondViewport: true, clip: { x: 0, y: 0, width: job.w, height: h, scale: 1 } });
      }
      writeFileSync(job.out, Buffer.from((await cdp("Page.captureScreenshot", params)).data, "base64"));
      console.log(`${job.out}  ${job.w}x${job.h} @${SCALE}x`);
      continue;
    }
    if (kind !== ".gif" && kind !== ".mp4") throw new Error(`unsupported output ${job.out}: use .png, .jpg, .gif or .mp4`);
    const fps = +opt("fps", kind === ".gif" ? 12 : 30), n = Math.ceil(SECONDS * fps), step = 1000 / fps;
    const maxScroll = has("scroll") ? await js("document.documentElement.scrollHeight - innerHeight") : 0;
    const frames = mkdtempSync(join(tmp, "f-"));
    // A page that defines window.__shootSeek(ms) is driven frame by frame (exact timing however slow the capture);
    // otherwise frames are taken in real time.
    const seekable = await js("typeof window.__shootSeek === 'function'");
    for (let i = 0; i < n; i++) {
      const started = Date.now();
      if (seekable) await js(`Promise.resolve(window.__shootSeek(${Math.round(i * step)})).then(() => new Promise((r) => requestAnimationFrame(() => r(true))))`);
      if (maxScroll > 0) {
        const p = Math.min(1, i / (n * 0.85)); // ease in-out, then hold at the bottom for the last 15%
        await js(`scrollTo(0, ${Math.round(maxScroll * (p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2))})`);
      }
      const shot = (await cdp("Page.captureScreenshot", { format: "png" })).data;
      writeFileSync(join(frames, `f${String(i).padStart(5, "0")}.png`), Buffer.from(shot, "base64"));
      // ponytail: real-time pacing per frame; switch to virtual time if animations look jerky on slow machines
      if (!seekable) await sleep(Math.max(0, step - (Date.now() - started)));
    }
    const inArgs = ["-y", "-loglevel", "error", "-framerate", String(fps), "-i", join(frames, "f%05d.png")];
    execFileSync(FFMPEG, kind === ".gif"
      ? [...inArgs, "-vf", `scale=${job.w}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle`, "-loop", "0", job.out]
      : [...inArgs, "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-movflags", "+faststart", job.out]);
    console.log(`${job.out}  ${n} frames, ${(n / fps).toFixed(1)}s, ${(statSync(job.out).size / 1048576).toFixed(2)} MB`);
  }
  if (problems) process.exitCode = 1;
  ws.close();
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
chrome.kill();
await exited;
try { rmSync(tmp, { recursive: true, force: true, maxRetries: 5 }); } catch {} // Chrome can still be flushing its profile; the OS cleans tmp
process.exit();
