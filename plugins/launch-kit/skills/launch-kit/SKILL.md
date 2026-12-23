---
name: launch-kit
description: Turns a working project into a launch — a bold one-page landing site (light and dark, phone-first, GitHub Pages deploy), social cards in every size from one HTML source (og:image, GitHub preview, X, LinkedIn, banners, avatar), demo GIFs and MP4s recorded from a real page, a professional repo (README hero, CI, release, Dependabot, issue/PR templates, SECURITY, CONTRIBUTING, Code of Conduct) and launch copy for HN, X, LinkedIn and Reddit, with every claim tied to a real run. Use whenever someone wants to launch, ship, announce, market or "make it look professional" — a landing page or website for their project, a README glow-up, social preview or OG images, a demo GIF/video, repo polish before going public, or launch posts — even if they only ask for one of those pieces.
---

# Launch kit

This skill takes a project that works and makes it look and read like a product people want to star. It was distilled from launching [Flockboard](https://github.com/flockboard/flockboard) (an open-source MCP server) from zero to public repo, npm package, live site, social kit and LinkedIn video in a few days — including the mistakes, which are in **Lessons** at the end.

What you produce, all from plain files with no framework and no build step:

1. **A landing page** — `site/index.html`, one file, light and dark, phone-first, deployed to GitHub Pages on every push. Its look comes from a theme: 5 styles (brutal, editorial, soft, terminal, swiss) × any palette, so no two launches look alike.
2. **Social cards** — one `og-card.html` rendered to eight sizes (og:image, GitHub social preview, X, square, portrait, two banners, avatar).
3. **Demo media** — a GIF for the README/site and an MP4 for X/LinkedIn, recorded from a real page, not mocked.
4. **A professional repo** — README with a centered hero, badges and GIF; CI, release and Pages workflows; Dependabot; issue and PR templates; SECURITY, CONTRIBUTING, CODE_OF_CONDUCT; topics and description.
5. **Launch copy** — the hero lines, the HN/X/LinkedIn/Reddit posts and the order to post them in.

The bundled files:

| Path | What |
| --- | --- |
| `templates/site/index.html` | Landing page with `{{PLACEHOLDERS}}` and `<!-- EDIT -->` notes |
| `templates/og-card.html` | One card that lays itself out for every social size |
| `templates/repo/` | `.github/` (workflows, Dependabot, templates), SECURITY, CONTRIBUTING, CODE_OF_CONDUCT, `.gitattributes` |
| `scripts/theme.mjs` | Theme generator: 8 presets, `random --seed N`, or one brand colour; contrast-checked light + dark palettes plus shape and type tokens, written into the page and the card with `--apply` |
| `scripts/shoot.mjs` | Page → PNG / GIF / MP4, social presets, and `--check` (the launch audit). Needs Node ≥ 22, Chrome, ffmpeg for GIF/MP4 |
| `references/design-system.md` | Theme tokens and styles, components, accessibility rules |
| `references/launch-playbook.md` | README shape, copy formulas, voice, channels, launch day, honesty rules |

Set `KIT` to this skill's directory and run the scripts as `node "$KIT/scripts/<name>.mjs" ...`.

## Workflow

### 1. Intake — read first, ask once

Read the project before asking anything: README, package manifest, the install command, what the CLI/API/UI actually does, license, repo URL, whether there's an existing site. Run it if you can. Then ask, in one round, only what you couldn't find:

- **Name and the one-line promise** (who it's for, what changes for them).
- **Voice**: loud (streamer energy, all-caps hero, jokes in the README) or plain (calm, technical). Loud on the surface still means plain in docs and anything a machine reads — see the playbook.
- **Look**: a brand colour if they have one, and a feel (bold/loud, editorial/calm, soft/friendly, terminal/hacker, swiss/clean). If they have no preference, don't ask in the abstract — show them (step 4).
- **Proof**: is there a real run, screenshot, benchmark or user quote you can show? If not, plan to make one (step 3) before writing claims.
- **Where it lives**: GitHub org/repo, Pages URL (`https://<owner>.github.io/<repo>/`) or a custom domain, package registry.

### 2. Write the story before the page

Draft in the chat, get a nod, then build. Every surface (site, README, cards, posts) reuses these same pieces, so they must be right once:

- **Hero**: three short lines, 1–3 words each, rhythm over meaning ("Swarm it. / Mega cook it. / Nobody waits."). Line 2 gets the hot colour, line 3 the cool one.
- **Pitch**: one plain sentence stating the problem and the fix ("Your subagents can't see each other. Flockboard lets them.").
- **Lede**: who it's for, where it runs, one concrete mechanism.
- **Three pains** the reader recognises, each with a one-line consequence.
- **How it works**: one sentence of mechanism, then three rules with names.
- **Features**: name + signature + one sentence each. If it's an API, the whole API.
- **When not to use it**: three or four honest cases. Keep this section; it's what makes the rest believable.
- **Install**: ≤ 4 commands, each with a short comment. Copy them from the README and run them.

### 3. Get real proof

The single most persuasive asset is a recording of the real thing working. Make one before polishing anything else:

- A product with a UI: record the UI doing a real task (`shoot.mjs <url> demo.gif --seconds 8`, or `--eval` to click through).
- A CLI: run it for real, render the transcript into a styled terminal page, record that. Never type fake output.
- A benchmark or result: state **exactly** what that run showed (n, task, numbers) and nothing broader. If the numbers are mixed, say so; a published loss earns more trust than a vague win.
- Anything illustrative (an animation of the idea) gets the word **illustration** next to it on the page.

Keep the run's id or command so the caption can cite it.

### 4. Build the landing page

```bash
mkdir -p site && cp "$KIT/templates/site/index.html" site/index.html
```

**Choose the look before filling content.** Never ship the template's default theme by accident, and never reuse the look of the user's other projects (check their other sites/repos if you know them) — every product should be recognisable on its own.

```bash
node "$KIT/scripts/theme.mjs" list                               # styles and presets
node "$KIT/scripts/theme.mjs" "#16a34a" --style soft --apply site/index.html   # from a brand colour
node "$KIT/scripts/theme.mjs" random --seed 42 --apply site/index.html          # something new
```

If the user has no strong preference, render the page in 3–4 different themes (different styles, not just different hues), put the screenshots side by side (`ffmpeg ... xstack`), open the image for them and ask which one with a short description of each. Recommend the one that fits the product's personality: dev infrastructure and tools that want energy → brutal or terminal; consumer and friendly → soft; serious, premium or writing-heavy → editorial; design-minded or minimal → swiss. Apply the choice to the page and the card with the same arguments. `theme.mjs` guarantees contrast; it can't judge fit — look at both modes.

Replace every `{{PLACEHOLDER}}`, follow each `<!-- EDIT -->` note, delete sections the product doesn't need (never leave a placeholder section), and add product-specific sections using the existing components (`.card`, `.cards`, `.rules`, `.features`, `.term`, `.shot`, `.not`). Use theme tokens (`var(--r)`, `var(--bw)`, `var(--shadow)`, `var(--display)`, `var(--hot)`…) in any CSS you add, never raw colours or pixel radii, so a re-theme still works. Read `references/design-system.md` first. Put `hero.gif` (step 6) and `og.png` (step 5) next to `index.html`.

Then audit and look at it:

```bash
node "$KIT/scripts/shoot.mjs" site/index.html --check             # must print ok at 390 and 1280
node "$KIT/scripts/shoot.mjs" site/index.html shots/phone.png --width 390 --height 844 --full
node "$KIT/scripts/shoot.mjs" site/index.html shots/desk-dark.png --width 1280 --height 800 --theme dark
```

Open the screenshots and actually look: headline not clipped, nothing scrolls sideways on the phone, dark mode has no invisible text, the GIF caption is true. `--check` catches leftover placeholders, sideways scroll, images without alt, text under 12px, small tap targets, a relative og:image and JS errors; it does not judge taste — you do.

Deploy: copy `templates/repo/.github/workflows/pages.yml`, then in the repo **Settings → Pages → Source: GitHub Actions**. It only deploys when `site/**` changes on `main` (or by hand: `gh workflow run pages.yml`).

### 5. Social cards

```bash
cp "$KIT/templates/og-card.html" scripts/og-card.html     # fill the placeholders, same mark and hero as the site
node "$KIT/scripts/theme.mjs" <same theme args> --apply scripts/og-card.html     # the card uses the dark palette
node "$KIT/scripts/shoot.mjs" scripts/og-card.html social/ --preset all
cp social/og.png site/og.png
```

That writes `og` 1200×630, `github` 1280×640, `x` 1600×900, `square` 1080², `portrait` 1080×1350, `x-banner` 1500×500, `linkedin-banner` 1584×396 and `avatar` 512² (at 2× pixel density). Look at every one — long names wrap differently per size; shorten the hero rather than shrinking type. Keep the HTML source in the repo so the next change is a re-render, not a redraw.

Upload by hand (no API for these): GitHub repo **Settings → General → Social preview** ← `github.png`; org/profile avatar ← `avatar.png`; banners on X/LinkedIn.

### 6. Demo media

```bash
node "$KIT/scripts/shoot.mjs" <demo page or url> site/hero.gif --width 1200 --height 750 --seconds 10
node "$KIT/scripts/shoot.mjs" <demo page or url> social/demo.mp4 --width 1080 --height 1350 --seconds 15   # LinkedIn/IG portrait
node "$KIT/scripts/shoot.mjs" site/index.html social/site-tour.mp4 --scroll --seconds 12 --width 1280 --height 800
```

Budgets: README/site GIF under ~8 MB (GitHub shows up to 10 MB; smaller loads faster — cut `--fps` to 10 or the size before cutting length); social MP4 under 20 s with the point made in the first 3. Capture at 2× is slower than real time, so animations in the recording run fast. For anything timed, give the page a `window.__shootSeek(ms)` function that sets its state for time `ms`: `shoot.mjs` then calls it before every frame and the timing is exact. For a promo video, build a small page at the target aspect (e.g. 540×675 CSS px with `--scale 2` = 1080×1350) with the headline, the real product in an iframe or screenshot, and an end card with the install line and URL; serve it over `http://` (e.g. `python3 -m http.server`) if it scrolls an iframe.

### 7. Polish the repo

Copy what applies from `templates/repo/` and fill the placeholders (`{{NAME}}`, `{{OWNER}}`, `{{REPO}}`, `{{PACKAGE}}`, `{{PACKAGE_JSON}}`, `{{LICENSE}}`, `{{BUILD_AND_TEST}}`, `{{CONDUCT_CONTACT}}`). The GitHub `${{ ... }}` expressions in workflows are not placeholders — leave them. `ci-node.yml` and `release-npm.yml` are for Node/npm projects; for other stacks keep their shape (matrix, concurrency, least-privilege `permissions`, tag-equals-version check) and swap the commands.

Rewrite the README to the shape in `references/launch-playbook.md` (centered hero, badges, GIF with a true caption, nav links, Why, Quick start, How it works, Docs, License). Then:

```bash
gh repo edit <owner>/<repo> --description "<pitch>" --homepage "<site url>" --add-topic <t1> --add-topic <t2>
gh api -X PUT repos/<owner>/<repo>/private-vulnerability-reporting
```

Enable Discussions if you link to them from the issue template config. Pin the repo on the org/profile page.

### 8. Launch copy

Write the posts from `references/launch-playbook.md`: plain Show HN title and a first comment that explains the mechanism; a louder X thread led by the demo clip; a calmer LinkedIn post with the portrait MP4 and the one true number; Reddit as "here's what happened", not a pitch. Every number in every post must be one you can point to a run for. Save drafts in the repo (`marketing/`) or wherever the user keeps them; never post on their behalf.

### 9. Report back

Tell the user: the site URL (or that Pages needs enabling), where the cards and media are, what needs a manual upload (social preview, avatar, banners), anything `--check` still flags, and which claims you made and the run behind each.

## Lessons (each one cost real time)

- **GitHub Pages fails on private repos on the Free plan.** The template's build job is skipped while the repo is private; flip it public, then re-run.
- **"No artifacts named github-pages"** happens when upload and deploy race in one job. Keep them as separate `build` and `deploy` jobs (the template does).
- **og:image must be an absolute https URL.** Relative paths work in the browser and fail on every social site. Re-scrape after changing it (LinkedIn Post Inspector, X card validator) — they cache hard.
- **GitHub's social preview is a separate upload** in Settings; it does not read og:image. The org avatar also caches for a while after upload; a hard refresh or a few minutes fixes it.
- **Numbers drift when the grader is fixed.** A demo caption said 10/10; after fixing a buggy grader the same run scored 9/10, and the README, site, video and posts all had to change. Re-verify every claim right before publishing, and keep the run id next to the claim.
- **A sentence can be false for the clip it captions.** "They read each other's notes" was true of the product and false of the run in the GIF. Caption the clip, not the product.
- **Mock-ups get labelled.** Animated illustrations say "illustration, not a real run" in the frame, and a real recording sits right next to them.
- **Borrow a genre, not a person.** A streamer's energy is fine; their name, face, clips or catchphrases presented as an endorsement are not.
- **npm trusted publishing (OIDC)**: don't set `registry-url` in `actions/setup-node` (it injects a placeholder token that overrides OIDC); the trusted-publisher form must match org, repo and workflow filename exactly ("package not found" in the token exchange = a typo there); the package must exist before you can configure it, so publish the first version by hand with a short-lived token the user creates and deletes themselves. Never handle the user's tokens yourself.
- **CI**: Windows keeps SQLite/temp files locked after close — close handles and tolerate cleanup errors in tests; a macOS job "cancelled" with no steps means no runner was available — re-run it, don't debug it. Ignore `@types/node` majors in Dependabot so types match your minimum Node.
- **Language bar**: a big landing page can make GitHub call a TypeScript project "HTML". The template `.gitattributes` marks `site/` and `docs/` as documentation.
- **Headless Chrome only emulates dark mode if asked** — `shoot.mjs --theme dark`. And it lays a page without a viewport meta tag out at 980 px in mobile mode; every page needs `<meta name="viewport">`.
