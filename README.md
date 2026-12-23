<div align="center">
<img src="assets/banner.svg" alt="claude-skills — every skill here started as a real problem, solved end-to-end, then generalized" width="100%"/>
</div>

**Website and live demo: [abcstark.github.io/claude-skills](https://abcstark.github.io/claude-skills/)** · try the [trip guide on your phone](https://abcstark.github.io/claude-skills/trips/thailand-26/), no install needed, or browse [ready-made itineraries](https://abcstark.github.io/claude-skills/trips/).

Every skill in this repo started as an actual multi-hour session solving a real problem, then got generalized into something reusable. Nothing here was written speculatively; if a skill says "watch out for X," it's because X actually happened and cost someone time to debug.

---

## Install

This repo is a Claude Code plugin marketplace. Add it once, then install whichever skills you want:

```
/plugin marketplace add abcSTARK/claude-skills
/plugin install secure-file-organizer@claude-skills
/plugin install travel-itinerary-builder@claude-skills
/plugin install launch-kit@claude-skills
```

That's it — the skills are now available in any Claude Code session.

---

## Skills

| Skill | What it does |
|---|---|
| [`travel-itinerary-builder`](plugins/travel-itinerary-builder) | Plans a multi-day trip from your bookings and wish-list, verifies every place, and generates a phone-first live trip guide (illustrated route map from real coastline, Now/Next, day plans, options, vetted food and bars), a shareable A4 PDF with working links, and PNG pages for WhatsApp. |
| [`launch-kit`](plugins/launch-kit) | Turns a working project into a launch: a one-page landing site in a theme of your choice (light/dark, phone-first, GitHub Pages deploy), social cards in eight sizes from one HTML source, demo GIFs and MP4s recorded from a real page, a professional repo (README hero, CI, release, templates, policies) and launch copy where every claim names the run behind it. |
| [`secure-file-organizer`](plugins/secure-file-organizer) | Organizes a messy filesystem into a clean category structure, detects sensitive personal documents by reading file *content* (not just filenames), and routes them into a macOS encrypted vault it creates and maintains. Also handles deeper domain-specific splits (study material by subject, resumes by year, travel docs by trip). |

More skills will land here over time — same bar: field-tested first, generalized second.

---

## secure-file-organizer, in more detail

### The problem it solves

A typical "organize my Downloads folder" request isn't really a file-sorting problem — it's a judgment problem wearing a file-sorting costume. The files that are easy to categorize (movies, installers, obviously-named documents) aren't the ones that matter. The ones that matter are:

- A PDF named `Unknown-3.pdf` or `scan.12306061442000.pdf` that turns out to be a government ID or someone's academic transcript.
- Two files with the same name in different folders that *look* like duplicates but aren't — a draft vs. a final version.
- An old installer that's genuinely safe to delete vs. one that's actually a rare build you can't easily re-download.
- A filename with an accented character that mysteriously "doesn't exist" when you try to move it (it's a macOS Unicode normalization quirk, not a missing file).

This skill encodes the judgment calls, not just the mechanical sorting.

### What makes it different from "just move files by extension"

- **Reads content to detect PII, not just filenames.** Generic or misleading filenames are exactly where sensitive documents hide. The skill treats ambiguous files as worth opening, not worth guessing about.
- **Creates and maintains a real encrypted vault** (macOS `hdiutil`/sparsebundle), with a hard rule that the agent never sees or types the vault password — the user sets it through the native system dialog.
- **Only deduplicates on cryptographic proof.** Same name, same size, same vibe — none of that is enough. Only a matching checksum gets a file deleted as a duplicate, and even then, only after being shown to the user for anything beyond a few obviously-safe cases.
- **Confirms before anything destructive**, and explains its reasoning when it does.
- **Ships a deterministic dedup scanner** (`scripts/find_duplicates.py`) instead of re-deriving ad hoc `shasum` loops every time.

### Example

> "My Downloads folder is a disaster — movies, random PDFs, some ID scans, duplicate installers everywhere. Can you sort it out?"

The skill will: survey what's actually there, propose a category structure before moving hundreds of files, open ambiguous documents to check for sensitive content, stand up an encrypted vault for anything sensitive it finds, remove only checksum-confirmed duplicates, and hand back a clear summary of what moved where — plus a flagged list of anything it wasn't confident enough to decide on its own.

---

## travel-itinerary-builder, in more detail

<img src="assets/travel-itinerary-builder-preview.jpg" alt="The live trip guide on a phone, page 1 of the PDF summary with the route map, and a day page" width="100%"/>

### The problem it solves

A group trip plan usually lives in five places: a spreadsheet, a WhatsApp thread, screenshots of YouTube recommendations, booking emails and someone's memory. On the road nobody can answer "where are we eating tonight, and how far is it?" without scrolling for ten minutes. And most AI-made itineraries are confident lists of places that closed last year.

### What it does differently

- **Verifies before it plans.** Every place on your list is checked for existence, opening hours on that weekday and rating, and corrected or flagged; every place it adds has to clear Google 4.5+ and be a proper venue. Entry rules, ferry slots, check-in times and weekend-only markets are looked up for your dates.
- **One data file, three outputs.** The agent writes a `trip.json`; a bundled script (`itinerary_kit.py`) renders the live HTML guide, the PDF and the PNGs from it, so every correction lands everywhere at once.
- **Built for use on the street.** Light, high-contrast and legible in sun; glass top and bottom bars that always show the day you're in; Now/Next during the trip; options for every flexible slot shown as swipeable cards; an Explore shortcut to food, places, options and events by area; an SOS button.
- **A real map, not a chart.** Coastline is clipped from OpenStreetMap-derived land polygons for your area and drawn as an illustrated route map with numbered pins and ferry/road/rail legs.
- **Checks its own work.** `itinerary_kit.py check` audits the page at phone and desktop widths (overflow, font sizes, tap targets, JS errors) and `render` reports any PDF card that doesn't fit and how many links the PDF has.

### Example

> "Five of us are doing Phuket, Krabi and Phi Phi from the 17th. Flights and hotels are booked, one friend lands at 8 pm on day one and it's his birthday on the 21st. Here's our YouTube list. Make something I can open on my phone during the trip, and a PDF for the group chat."

[Open the live demo](https://abcstark.github.io/claude-skills/trips/thailand-26/) built from this example, or build it yourself (needs `pip install playwright pypdf` for the PDF/PNG step):

```
cd plugins/travel-itinerary-builder/skills/travel-itinerary-builder
python3 scripts/itinerary_kit.py all examples/andaman-trip.json --out /tmp/andaman
```

---

## launch-kit, in more detail

<img src="assets/launch-kit-preview.jpg" alt="The Flockboard landing page on desktop and phone, its og:image, square post and avatar: the launch that launch-kit was distilled from" width="100%"/>

### The problem it solves

You built something that works. Now it needs a site, a README that sells it, an og:image so links don't look broken, a demo GIF, CI badges, issue templates, a security policy and launch posts. Each of those is an afternoon of fiddling, and the result usually looks like every other generated landing page: purple gradient, soft shadows, "Supercharge your workflow".

### What it does differently

- **A different look every launch.** Five styles (brutal, editorial, soft, terminal, swiss) times any palette: pick a preset, roll `theme.mjs random`, or derive everything from one brand colour. Every palette is contrast-checked in light and dark, and the skill shows you 3–4 options on your real content before you pick.
- **One card, eight sizes.** `og-card.html` lays itself out for og:image, the GitHub social preview, X, square, portrait, both banners and the avatar; `shoot.mjs --preset all` renders them all at 2×.
- **Real proof, not mock-ups.** Demo media is recorded from the real page or run with a zero-dependency headless-Chrome recorder (PNG, GIF, MP4, scroll-through). Illustrations are labelled, and captions say only what that run showed.
- **Checks its own work.** `shoot.mjs --check` audits the page at phone and desktop widths: leftover placeholders, sideways scroll, missing alt text, text under 12 px, small tap targets, relative og:image URLs, JS errors.
- **Lessons from a real launch.** It was distilled from launching [Flockboard](https://github.com/flockboard/flockboard) (site, npm, plugin, social kit, LinkedIn video). Pages failing on private repos, upload and deploy racing, npm trusted-publishing traps, and a caption that had to go from 10/10 to 9/10 after a grader fix are all written into the skill.

### Example

> "This is my open-source CLI. We go public next week — make it look professional: landing page, a better README and whatever images I need for X and LinkedIn."

Try the tools on their own (needs Node ≥ 22 and Chrome; ffmpeg for GIF/MP4):

```
cd plugins/launch-kit/skills/launch-kit
node scripts/theme.mjs list
node scripts/shoot.mjs templates/og-card.html /tmp/cards/ --preset all
node scripts/shoot.mjs https://flockboard.github.io/flockboard/ --check
```

---

## Repo structure

```
claude-skills/
├── .claude-plugin/
│   └── marketplace.json          # marketplace manifest — lists every plugin below
└── plugins/
    ├── travel-itinerary-builder/
    │   ├── .claude-plugin/plugin.json
    │   └── skills/travel-itinerary-builder/
    │       ├── SKILL.md                      # workflow, planning rules, design system, lessons
    │       ├── scripts/
    │       │   ├── itinerary_kit.py          # trip.json -> HTML guide, PDF, PNGs, layout audit
    │       │   └── fetch_coastline.py        # clips real coastline for the route map
    │       ├── references/trip-schema.md     # every trip.json field
    │       ├── examples/                     # a complete 8-day trip + its coastline
    │       └── evals/evals.json
    ├── launch-kit/
    │   ├── .claude-plugin/plugin.json
    │   └── skills/launch-kit/
    │       ├── SKILL.md                      # workflow, copy rules, lessons from a real launch
    │       ├── scripts/theme.mjs             # styles x palettes, contrast-checked, light + dark
    │       ├── scripts/shoot.mjs             # page -> PNG/GIF/MP4, social presets, --check audit
    │       ├── templates/                    # landing page, og card, repo files (.github, policies)
    │       ├── references/                   # design system, launch playbook
    │       └── evals/evals.json
    └── secure-file-organizer/
        ├── .claude-plugin/
        │   └── plugin.json
        └── skills/
            └── secure-file-organizer/
                ├── SKILL.md                      # the skill itself
                ├── references/                   # docs loaded in as needed
                │   └── encrypted-vault-guide.md
                ├── scripts/                       # deterministic helper code
                │   └── find_duplicates.py
                └── evals/                          # test cases used to validate it
                    └── evals.json
```

Each future skill gets its own `plugins/<skill-name>/` directory following the same shape.

---

## Contributing / adding a new skill

1. Create `plugins/<name>/.claude-plugin/plugin.json` and `plugins/<name>/skills/<name>/SKILL.md`.
2. Add an entry to `.claude-plugin/marketplace.json`.
3. Write it from a real problem, not a hypothetical — if you haven't hit the edge case yet, you probably don't know the right instruction for it yet either.
4. Test it with realistic prompts before merging — the `evals/` folder convention in `secure-file-organizer` is a reasonable template to follow.

---

## License

[MIT](LICENSE)
