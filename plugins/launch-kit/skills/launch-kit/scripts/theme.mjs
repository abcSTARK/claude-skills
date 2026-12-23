#!/usr/bin/env node
// Generate a site theme (colours + shape + type) so no two launches look the same.
// Colours are built in OKLCH and nudged until they pass WCAG contrast, in light and dark.
//
//   node theme.mjs list                                  # styles and presets
//   node theme.mjs ember                                 # print a preset's CSS
//   node theme.mjs random --seed 7                       # a random palette + style (same seed = same theme)
//   node theme.mjs "#16a34a" --style soft                # derive everything from one brand colour
//   node theme.mjs lagoon --apply site/index.html --apply scripts/og-card.html
//
// --apply replaces the block between /* theme:start */ and /* theme:end */ in each file
// (the launch-kit templates have these markers). og-card.html gets the dark palette only.
// --style overrides the shape/type style of any preset, random or brand colour.

import { readFileSync, writeFileSync } from "node:fs";

// ---------------------------------------------------------------- styles: shape + type
const SERIF = `"Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif`;
const ROUNDED = `ui-rounded, "SF Pro Rounded", "Hiragino Maru Gothic ProN", "Arial Rounded MT Bold", system-ui, sans-serif`;
const SANS = `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`;
const MONO = `ui-monospace, "SF Mono", "Cascadia Code", Menlo, Consolas, monospace`;
const STYLES = {
  brutal: { about: "ink borders, hard offset shadows, grid paper, huge uppercase headline",
    bw: "2px", r: "10px", shadow: "5px 5px 0 var(--line)", shadowSm: "4px 4px 0 var(--line)", shadowHover: "6px 6px 0 var(--line)", shadowPress: "2px 2px 0 var(--line)", lift: "2px",
    display: SANS, weight: 900, case: "uppercase", track: "-.055em", pattern: "grid" },
  editorial: { about: "serif display type, hairline rules, no shadows, sentence case, quiet paper",
    bw: "1px", r: "3px", shadow: "none", shadowSm: "none", shadowHover: "none", shadowPress: "none", lift: "0px",
    display: SERIF, weight: 700, case: "none", track: "-.025em", pattern: "none" },
  soft: { about: "rounded type, big radii, soft layered shadows, dotted background",
    bw: "1px", r: "20px", shadow: "0 1px 2px rgb(0 0 0 / .06), 0 10px 30px -8px rgb(0 0 0 / .18)", shadowSm: "0 1px 2px rgb(0 0 0 / .08), 0 4px 12px -4px rgb(0 0 0 / .2)",
    shadowHover: "0 2px 4px rgb(0 0 0 / .08), 0 14px 32px -8px rgb(0 0 0 / .25)", shadowPress: "0 1px 2px rgb(0 0 0 / .1)", lift: "2px",
    display: ROUNDED, weight: 800, case: "none", track: "-.04em", pattern: "dots" },
  terminal: { about: "monospace display, thin borders, accent-coloured offset shadows, scanlines",
    bw: "1px", r: "4px", shadow: "4px 4px 0 var(--hot)", shadowSm: "3px 3px 0 var(--hot)", shadowHover: "5px 5px 0 var(--hot)", shadowPress: "1px 1px 0 var(--hot)", lift: "1px",
    display: MONO, weight: 700, case: "none", track: "-.06em", pattern: "lines" },
  swiss: { about: "heavy rules, square corners, no shadows, tight bold sans, clean paper",
    bw: "3px", r: "0px", shadow: "none", shadowSm: "none", shadowHover: "none", shadowPress: "none", lift: "0px",
    display: SANS, weight: 800, case: "none", track: "-.05em", pattern: "none" },
};
const PATTERNS = {
  grid: ["linear-gradient(var(--bg-grid) 1px, transparent 1px), linear-gradient(90deg, var(--bg-grid) 1px, transparent 1px)", "32px 32px"],
  dots: ["radial-gradient(var(--bg-grid) 1.2px, transparent 1.6px)", "22px 22px"],
  lines: ["repeating-linear-gradient(0deg, var(--bg-grid) 0 1px, transparent 1px 4px)", "auto"],
  none: ["none", "auto"],
};

// ---------------------------------------------------------------- presets: hue choices + a style
// hot = main accent (CTA, kicker, hero line 2), cool = second accent (hero line 3, focus), paper = background tint
const PRESETS = {
  ember:    { style: "brutal",    hot: [38, .2],  cool: 265, paper: [75, .025], about: "the Flockboard look: cream paper, orange + cobalt" },
  lagoon:   { style: "soft",      hot: [190, .13], cool: 330, paper: [200, .018], about: "teal + raspberry on cool mist" },
  orchid:   { style: "brutal",    hot: [320, .2], cool: 170, paper: [320, .02], about: "magenta + mint on blush paper" },
  press:    { style: "editorial", hot: [25, .19], cool: 250, paper: [85, .02], about: "newspaper: crimson + navy on newsprint" },
  phosphor: { style: "terminal",  hot: [145, .19], cool: 75, paper: [150, .012], about: "green phosphor + amber" },
  bauhaus:  { style: "swiss",     hot: [28, .21], cool: 255, paper: [95, .012], about: "red + blue on white, square and heavy" },
  citrus:   { style: "soft",      hot: [105, .17], cool: 285, paper: [100, .03], about: "lime + violet on lemon cream" },
  midnight: { style: "editorial", hot: [280, .17], cool: 60, paper: [270, .02], about: "indigo + gold, serif, calm" },
};

// ---------------------------------------------------------------- colour maths (OKLCH -> sRGB, WCAG)
const toLin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
function oklchToLinear(L, C, h) {
  const a = C * Math.cos((h * Math.PI) / 180), b = C * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}
function color(L, C, h) { // gamut-map by lowering chroma
  for (let c = C; ; c -= 0.005) {
    const rgb = oklchToLinear(L, Math.max(c, 0), h);
    if (c <= 0 || rgb.every((v) => v >= -1e-4 && v <= 1 + 1e-4)) return { L, C: Math.max(c, 0), h, lin: rgb.map((v) => Math.min(1, Math.max(0, v))) };
  }
}
const hex = (c) => "#" + c.lin.map((v) => Math.round(toGam(v) * 255).toString(16).padStart(2, "0")).join("");
const rgba = (c, a) => `rgba(${c.lin.map((v) => Math.round(toGam(v) * 255)).join(", ")}, ${a})`;
const lum = (c) => 0.2126 * c.lin[0] + 0.7152 * c.lin[1] + 0.0722 * c.lin[2];
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
function hexToOklch(h) {
  const n = h.replace("#", ""), v = (n.length === 3 ? n.replace(/./g, "$&$&") : n).match(/../g).map((x) => toLin(parseInt(x, 16) / 255));
  const l = Math.cbrt(0.4122214708 * v[0] + 0.5363015719 * v[1] + 0.0514770573 * v[2]), m = Math.cbrt(0.2119034982 * v[0] + 0.6806995451 * v[1] + 0.1073969566 * v[2]), s = Math.cbrt(0.0883024619 * v[0] + 0.2817188376 * v[1] + 0.6299787005 * v[2]);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, b = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(a, b), ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360];
}
// walk lightness from `from` in `dir` until every [other, ratio] pair passes
function fit(from, C, h, dir, needs) {
  for (let L = from; L > 0.02 && L < 0.99; L += dir * 0.005) {
    const c = color(L, C, h);
    if (needs.every(([o, r]) => contrast(c, o) >= r)) return c;
  }
  throw new Error(`cannot reach contrast for hue ${h}`);
}

function palette({ hot: [hh, hc], cool: ch, paper: [ph, pc] }) {
  const out = {};
  for (const mode of ["light", "dark"]) {
    const D = mode === "dark";
    const bg = color(D ? 0.17 : 0.955, pc * (D ? 0.7 : 1), ph), card = color(D ? 0.215 : 0.985, pc * (D ? 0.8 : 0.6), ph);
    const ink = color(D ? 0.945 : 0.2, Math.min(pc, 0.02), ph);
    const muted = fit(D ? 0.8 : 0.48, 0.025, ph, D ? 1 : -1, [[bg, 4.6], [card, 4.6]]);
    const lightInk = color(0.985, 0.012, hh), darkInk = color(0.17, 0.03, hh);
    const hotInk = D ? darkInk : lightInk;
    const hot = D ? fit(0.7, hc, hh, 1, [[bg, 4.5], [hotInk, 4.5]]) : fit(0.62, hc, hh, -1, [[hotInk, 4.5], [bg, 3]]);
    const cool = D ? fit(0.72, Math.min(hc, 0.17), ch, 1, [[bg, 4.5]]) : fit(0.55, Math.min(hc + 0.02, 0.22), ch, -1, [[bg, 4.5]]);
    const done = D ? fit(0.78, 0.16, 150, 1, [[bg, 4.5]]) : fit(0.5, 0.14, 150, -1, [[card, 4.5]]);
    const bad = D ? fit(0.68, 0.19, 22, 1, [[bg, 4.5]]) : fit(0.5, 0.19, 22, -1, [[card, 4.5]]);
    const codeBg = D ? color(0.11, Math.min(pc, 0.015), ph) : color(0.2, Math.min(pc, 0.02), ph);
    const codeInk = color(0.93, Math.min(pc, 0.02), ph);
    const codeMuted = fit(0.62, 0.02, ph, 1, [[codeBg, 4.5]]);
    const codeHot = fit(0.72, hc, hh, 1, [[codeBg, 4.5]]);
    out[mode] = { bg, card, ink, muted, hot, hotInk, cool, done, bad, codeBg, codeInk, codeMuted, codeHot, grid: rgba(ink, D ? 0.06 : 0.07) };
  }
  return out;
}

function css(p, st, name, cardOnly) {
  const v = (m) => `--bg: ${hex(m.bg)}; --bg-grid: ${m.grid}; --card: ${hex(m.card)}; --ink: ${hex(m.ink)}; --muted: ${hex(m.muted)};
  --line: ${hex(m.ink)}; --hot: ${hex(m.hot)}; --hot-ink: ${hex(m.hotInk)}; --cobalt: ${hex(m.cool)}; --done: ${hex(m.done)}; --bad: ${hex(m.bad)};
  --code-bg: ${hex(m.codeBg)}; --code-ink: ${hex(m.codeInk)}; --code-muted: ${hex(m.codeMuted)}; --code-hot: ${hex(m.codeHot)};`;
  const [pat, patSize] = PATTERNS[st.pattern];
  const shape = `--bw: ${st.bw}; --r: ${st.r}; --r-sm: calc(var(--r) * .8); --r-lg: calc(var(--r) * 1.2);
  --shadow: ${st.shadow}; --shadow-sm: ${st.shadowSm}; --shadow-hover: ${st.shadowHover}; --shadow-press: ${st.shadowPress}; --lift: ${st.lift};
  --display: ${st.display}; --display-weight: ${st.weight}; --case: ${st.case}; --track: ${st.track};
  --pattern: ${pat}; --pattern-size: ${patSize};
  --sans: ${SANS};
  --mono: ${MONO};`;
  const head = `/* theme:start ${name}${cardOnly ? " card" : ""} — generated by launch-kit scripts/theme.mjs; re-run it to change the look */`;
  if (cardOnly) return `${head}\n:root {\n  ${v(p.dark)}\n  ${shape}\n}\n/* theme:end */`;
  return `${head}
:root {
  ${v(p.light)}
  ${shape}
}
@media (prefers-color-scheme: dark) {
  :root {
    ${v(p.dark).replace(/\n  /g, "\n    ")}
  }
}
/* theme:end */`;
}

// ---------------------------------------------------------------- cli
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(`--${k}`); return i < 0 ? undefined : args[i + 1]; };
const applyTo = args.flatMap((a, i) => (args[i - 1] === "--apply" ? [a] : []));
const what = args.find((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));
if (!what || what === "list") {
  console.log("styles:");
  for (const [k, s] of Object.entries(STYLES)) console.log(`  ${k.padEnd(10)} ${s.about}`);
  console.log("presets (name  style  look):");
  for (const [k, p] of Object.entries(PRESETS)) console.log(`  ${k.padEnd(10)} ${p.style.padEnd(10)} ${p.about}`);
  console.log('also: random [--seed N]  |  "#rrggbb" [--style S]');
  process.exit(0);
}
let spec, name = what;
if (PRESETS[what]) spec = { ...PRESETS[what] };
else if (what === "random") {
  let seed = +(opt("seed") ?? Math.floor(Math.random() * 1e6));
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const hh = Math.round(rnd() * 360);
  spec = { hot: [hh, 0.15 + rnd() * 0.07], cool: Math.round(hh + 140 + rnd() * 80) % 360, paper: [rnd() < 0.5 ? hh : Math.round(hh + 180) % 360, 0.008 + rnd() * 0.02], style: Object.keys(STYLES)[Math.floor(rnd() * 5)] };
  name = `random --seed ${opt("seed") ?? "(unseeded)"}`;
} else if (/^#?[0-9a-f]{3}([0-9a-f]{3})?$/i.test(what)) {
  const [, C, h] = hexToOklch(what);
  spec = { hot: [h, Math.max(C, 0.12)], cool: Math.round(h + 180) % 360, paper: [h, 0.018], style: "brutal" };
} else { console.error(`unknown theme "${what}". Try: node theme.mjs list`); process.exit(1); }
if (opt("style")) { if (!STYLES[opt("style")]) { console.error(`unknown style ${opt("style")}`); process.exit(1); } spec.style = opt("style"); }
name += ` (${spec.style})`;
const p = palette(spec), st = STYLES[spec.style];

if (!applyTo.length) console.log(css(p, st, name, false));
for (const f of applyTo) {
  const src = readFileSync(f, "utf8");
  const m = src.match(/\/\* theme:start[^*]*\*\/[\s\S]*?\/\* theme:end \*\//);
  if (!m) { console.error(`${f}: no /* theme:start */ ... /* theme:end */ block`); process.exitCode = 1; continue; }
  writeFileSync(f, src.replace(m[0], css(p, st, name, /theme:start[^*]* card/.test(m[0]))));
  console.log(`${f}: ${name}`);
}
console.error(`contrast  light: hot-ink on hot ${contrast(p.light.hotInk, p.light.hot).toFixed(1)}, muted ${contrast(p.light.muted, p.light.bg).toFixed(1)}, cool ${contrast(p.light.cool, p.light.bg).toFixed(1)}`
  + `  |  dark: hot ${contrast(p.dark.hot, p.dark.bg).toFixed(1)}, muted ${contrast(p.dark.muted, p.dark.bg).toFixed(1)}, cool ${contrast(p.dark.cool, p.dark.bg).toFixed(1)}`);
