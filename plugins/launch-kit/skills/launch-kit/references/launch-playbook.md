# Launch playbook

## The README shape

```markdown
<div align="center">
<h1>name</h1>
<h3>HERO LINE ONE. HERO LINE TWO. HERO LINE THREE.</h3>
<p><b>The one-sentence pitch.</b></p>
<p> badges: version · CI · license · runtime · category </p>
<img src="docs/assets/hero.gif" alt="what the recording shows" width="820"><br>
<sub>One true sentence about this exact run. <a href="...">Open the interactive version</a></sub>
<p><a href="#quick-start">Install</a> · <a href="#how-it-works">How it works</a> · <a href="#docs">Docs</a></p>
</div>
```

Then: one paragraph of what it is → **Why** (three pains as bullets, then a "You get | How" table) → **Quick start** (per client/platform, copy-pasteable, tested) → **How it works** (mechanism, one diagram) → feature/API reference or links → **When not to use it** → Docs → Contributing → License. Badge colours use the brand hex (`?color=ff6b3d`). Keep the GIF in `docs/assets/` and the same file in `site/`.

## Copy formulas

- **Hero**: three 1–3 word imperatives or states with rhythm. Verb-it pattern ("Sort it. Vault it. Forget it.") works for tools; noun pattern ("One slot. Any reader. No clobbering.") for infrastructure.
- **Pitch**: "Your X can't/doesn't Y. Name does/lets them." Problem first, product second, no adjectives.
- **Pain cards**: short name ("Duplicate work") + the cost in a sentence ("Three agents grep the same folder. You pay for it three times.").
- **Rules**: named principles that read like slogans but are literally true ("One slot, one writer").
- **Honesty corner**: "Small tasks — one agent finishes before six finish reading the plan." Specific, a little funny, never self-deprecating about quality.

## Voice

Pick one per project and write it down (a `marketing/VOICE.md`):

- **Loud**: all-caps hero, streamer/genre energy, jokes in the README, site, viewer and social. Map each catchphrase to a real feature so the joke is also the pitch.
- **Plain**: same structure, calm words. Default for enterprise, security, data tools.

Either way: **docs, API references, error messages and anything a model or script reads stay plain and precise.** Jokes in tool output cost tokens and confuse agents. Borrow a genre's energy, never a real person's name, face, clips or catchphrases as an endorsement.

## Channels

| Channel | Format | Tone |
| --- | --- | --- |
| README + site | GIF hero, real install block | Brand voice |
| Show HN | Title `Show HN: Name – what it does in plain words`; first comment explains the design decisions and the limits | Plain, technical, no hype |
| X | Thread: hook line → demo clip → how it works → install + link. Image/clip in the first post | Loudest |
| LinkedIn | Portrait MP4 (1080×1350) or a still; 5–8 short lines: problem, what you built, the one true number, link in the first comment | Calm, personal ("we built", "what we learned") |
| Reddit (relevant subs) | "I tried X, here's what happened" + clip; answer every comment | Show, don't pitch; read each sub's self-promo rules |
| Directories / awesome-lists | Listing with GIF | Plain |

## Launch day

1. Tuesday or Wednesday, ~8am US Pacific. Repo public, package published, site live, social preview uploaded — check all four from a logged-out browser.
2. Show HN → X → LinkedIn → Reddit, about an hour apart.
3. Reply to every comment for the first six hours. Fix small reported bugs same day and say so in the thread.
4. Before: 2–3 teaser screenshots without a link; 5–10 friends try the install on clean machines (macOS, Linux, Windows).
5. After: one post a week built from something real (a user's run, a benchmark, a lesson).

## Honesty rules

- Every number names its run: task, n, model/version, date. "Found all 10 planted issues in 3 of 3 runs (vs 1 of 3 without)" — not "finds every bug".
- Publish the losses next to the wins (cost, speed). It is the most credible thing on the page.
- If the data says "no difference", don't claim the difference.
- Re-check every claim the day you publish; graders, prompts and versions drift.
- Illustrations say "illustration". Recordings say "real run", with the id.
- Profile/brand assets for a real company or person only with their permission.
