# Design system

The template's structure is fixed (one bold headline in three coloured lines, a terminal install block, cards, rules, an honesty section) but its **look is a theme**: a palette plus a style, written by `scripts/theme.mjs` between `/* theme:start */` and `/* theme:end */`. Change the theme and the whole page and card change together.

## Styles

| Style | Shape and type | Fits |
| --- | --- | --- |
| `brutal` | 2 px ink borders, hard offset shadows, grid paper, 900-weight uppercase sans headline | Dev tools with energy, loud launches (Flockboard) |
| `editorial` | Serif display, hairline borders, no shadows, sentence case, plain paper | Premium, calm, writing-heavy, personal collections |
| `soft` | Rounded display font, 20 px radii, soft layered shadows, dotted paper | Consumer apps, friendly tools |
| `terminal` | Monospace display, thin borders, accent-coloured offset shadows, scanlines | CLIs, infra, security, hacker tone |
| `swiss` | 3 px rules, square corners, no shadows, tight bold sans | Design tools, minimal products |

Presets pair a style with a palette: `ember` (brutal, orange + cobalt), `orchid` (brutal, magenta + mint), `lagoon` (soft, teal + raspberry), `citrus` (soft, lime + violet), `press` (editorial, crimson + navy), `midnight` (editorial, indigo + gold), `phosphor` (terminal, green + amber), `bauhaus` (swiss, red + blue). `random --seed N` and `"#hex" --style S` make new ones. Fonts are system stacks only (serif, rounded, mono, sans) — nothing to load.

## Tokens

Colour (light and dark values generated, contrast-checked): `--bg` page, `--bg-grid` pattern ink, `--card` raised surface, `--ink`/`--line` text and borders, `--muted` secondary text (≥ 4.5:1), `--hot` main accent with `--hot-ink` on it (≥ 4.5:1), `--cobalt` second accent and focus ring (≥ 4.5:1 on `--bg`), `--done`, `--bad`, and the terminal set `--code-bg`, `--code-ink`, `--code-muted`, `--code-hot`.

Shape and type: `--bw` border width, `--r`/`--r-sm`/`--r-lg` radii, `--shadow`, `--shadow-sm`, `--shadow-hover`, `--shadow-press`, `--lift` (button hover offset), `--display` headline font, `--display-weight`, `--case` (headline text-transform), `--track` (hero letter-spacing), `--pattern`/`--pattern-size` (background), `--sans`, `--mono`.

**Any CSS you add uses these tokens**, never raw hex values or pixel radii; otherwise the next re-theme leaves your section behind.

## Type

- **Hero h1**: `clamp(3rem, 12vw, 8.5rem)`, `var(--display)` at `var(--display-weight)`, `text-transform: var(--case)`, `letter-spacing: var(--track)`, three `<span>` lines (plain / `.hot` / `.cool`).
- **Section h2**: `clamp(2rem, 6vw, 3.5rem)`, same display font, weight and case as the hero.
- **Kicker** above each h2: mono, 13 px, uppercase, `.12em` tracking, `--hot`. Facts, not slogans ("How it works", "Honesty corner", "Open source · CLI · v0.1").
- **Pitch**: `clamp(1.25rem, 3vw, 1.75rem)`, 700. **Lede**: `clamp(1.125rem, 2.4vw, 1.375rem)`, `--muted`, max 40 rem.
- Body 17 px / 1.6. Nothing under 12 px anywhere (the audit checks).

## Components (all in the template)

| Class | What | Rule |
| --- | --- | --- |
| `.btn.primary` / `.btn.ghost` | CTA buttons with a 4 px hard shadow that lifts on hover and presses on active | One primary per view |
| `.term` | Dark terminal with traffic-light dots and a label | Real commands only, `#` comments in `.c`, prompt in `.p` |
| `.cards > .card` | Grid of bordered cards; `.num` gives the big orange 01/02/03 | Three is the right number |
| `.rules > div` | Text blocks with a 4 px hot left rule | For named principles |
| `.features > li` | Name (code style) + signature + sentence, two columns collapsing to one | For an API or feature list |
| `.shot` | Bordered, shadowed image/GIF with a `figcaption` | The caption states exactly what the recording shows |
| `.not > li` | Dashed-border cards | Honesty section only — dashed means "not this" |
| `.diagram` (add it if needed) | Card holding an inline SVG; boxes `fill: var(--bg); stroke: var(--line)`; hot = writes/actions, cobalt dashed = reads/flows | Give the SVG `role="img"`, `<title>`, `<desc>`; wrap wide ones in a horizontally scrolling `.scroll` with `tabindex="0"` |

Layout: content in `.wrap` (max 68 rem, 1 rem side padding); sections padded `clamp(3rem, 8vw, 6rem)`; grids use `repeat(auto-fit, minmax(15rem, 1fr))` so they reflow without breakpoints. Give grid children `min-width: 0` so long code can't push the page sideways.

## Accessibility (non-negotiable)

- Skip link first in `<body>`; `<main id="main">`; one `h1`; sections `aria-labelledby` their h2.
- `:focus-visible` outline 3 px `--cobalt` with offset — never remove it.
- Every image has `alt` that says what the recording shows; decorative SVGs `aria-hidden="true"`.
- Animations sit behind `@media (prefers-reduced-motion: reduce)` with a static end state.
- Contrast: body and muted text ≥ 4.5:1; `--hot` is for large text, buttons with `--hot-ink`, and accents — check it if you change it.
- Hide nav items on phones rather than wrapping them (`li:not(:last-child)` hidden under 40 rem keeps the GitHub link).

## Picking a theme with the user

Different styles, not different hues, are what make pages feel different. When showing options, render 3–4 themes from different styles on the real content, side by side, light mode first, and say in one line what each feels like. Check the chosen one in dark mode too. A brand colour goes in as `"#hex"`; `theme.mjs` derives the light and dark accents, the complementary second accent and a tinted paper from it.

Whatever the theme: no third accent, no gradients on text, no glassmorphism. Those are the generic AI-landing-page tells this system exists to avoid.
