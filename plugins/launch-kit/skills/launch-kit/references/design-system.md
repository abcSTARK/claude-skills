# Design system

The look: **warm paper, black ink, one hot colour, one cool colour.** Neo-brutalist — 2 px ink borders, hard offset shadows with no blur, a faint 32 px grid behind everything, a huge uppercase headline. It reads as confident and hand-made, survives screenshots and compression, and works in light and dark with the same rules.

## Tokens

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--bg` | `#f3ede2` | `#120f0c` | Page (warm, never pure white/black) |
| `--bg-grid` | `rgba(23,19,15,.06)` | `rgba(243,237,226,.05)` | The 32 px grid lines |
| `--card` | `#fffaf1` | `#1d1915` | Raised surfaces |
| `--ink` / `--line` | `#17130f` | `#f3ece0` | Text, borders, shadows |
| `--muted` | `#5c5247` | `#b3a797` | Secondary text (≥ 4.5:1 on `--bg` and `--card`) |
| `--hot` | `#e8400c` | `#ff6b3d` | Primary accent: CTA, kicker, hero line 2, numbers |
| `--hot-ink` | `#fff7ef` | `#1a0d05` | Text on `--hot` |
| `--cobalt` | `#2347e0` | `#8ea4ff` | Second accent: hero line 3, focus ring, links in diagrams |
| `--done` | `#157a43` | `#45d98a` | Success states only |
| `--code-bg` / `--code-ink` | `#17130f` / `#f3ede2` | `#000` / `#f3ece0` | Terminal blocks (dark in both themes) |
| `--shadow` | `5px 5px 0 var(--line)` | same | Hard shadow on cards and the terminal |

Fonts are the system stacks (`--sans`, `--mono`) — no web fonts, no layout shift, nothing to load.

## Type

- **Hero h1**: `clamp(3rem, 12vw, 8.5rem)`, weight 900, uppercase, `letter-spacing: -.055em`, `line-height: .88`, three `<span>` lines (plain / `.hot` / `.cool`).
- **Section h2**: `clamp(2rem, 6vw, 3.5rem)`, 900, uppercase, `-.03em`.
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

## Rebrand recipe

1. Pick the brand's one colour as `--hot`. Light theme: darken until `--hot-ink` (near white) on it is ≥ 4.5:1 and it is ≥ 3:1 on `--bg`. Dark theme: lighten until it is ≥ 3:1 on `#120f0c` and use a near-black `--hot-ink`.
2. Pick `--cobalt` roughly opposite on the colour wheel (orange ↔ blue, green ↔ magenta, yellow ↔ violet) at similar lightness.
3. Tint `--bg`/`--card` slightly toward the hot hue (warm brand → cream paper, cool brand → `#eef1f5`-ish paper); keep `--ink` near-black with the same tint.
4. Change the same tokens in `og-card.html` (it uses the dark palette) and in the mark's SVG fills.
5. Re-run `--check` and screenshot both themes.

Don't add a third accent, gradients on text, glassmorphism, rounded-everything or soft blurry shadows — that's the generic look this system exists to avoid.
