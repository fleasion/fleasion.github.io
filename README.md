# fleasion.github.io

The official Fleasion website: <https://fleasion.github.io/>. Built with [Astro](https://astro.build) and deployed to GitHub Pages by GitHub Actions.

## Everyday edits (no coding needed)

Edit these on GitHub and commit to `main`. The site rebuilds itself in about a minute.

| What | File |
| --- | --- |
| Status bar on every page (working / not working / update out) | `src/data/status.json` |
| Highlights for the next release (home page and What's new) | `src/data/next-release.json` |
| Discord member count, links, fake domains | `src/data/site.json` |
| A community pack | `src/data/packs/<id>.json` (set `"hidden": true` to take one down) |

Downloads, file sizes, SHA-256 checksums, download totals and the release history come from GitHub Releases automatically every time the site builds. It also rebuilds once a day.

## Community packs

Anyone can submit a pack with the **Submit a pack** issue form. The `Pack submission` workflow checks the config link (must be JSON on GitHub) and the screenshot, then commits the pack to `main` and redeploys. If something's wrong, it comments on the issue and the submitter can edit it to retry. Reports come in through the **Report a pack** form.

## Rebuild after a Fleasion release

Add this to the Fleasion release workflow, with a token that can write to this repository:

```bash
gh api repos/fleasion/fleasion.github.io/dispatches -f event_type=release
```

## Local development

Needs Node 22.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # outputs to dist/
```

## One-time setup

In **Settings > Pages**, set **Source** to **GitHub Actions**.
