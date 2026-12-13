# fleasion.github.io

The official Fleasion website: <https://fleasion.github.io/>. Built with [Astro](https://astro.build) and [UnoCSS](https://unocss.dev) (Wind4 preset, Iconify icons), run with [Bun](https://bun.sh), and deployed to GitHub Pages by GitHub Actions. Colours, fonts and shared classes such as `btn` and `glass` live in `uno.config.ts`.

## Everyday edits (no coding needed)

Edit these on GitHub and commit to `main`. The site rebuilds itself in about a minute.

| What | File |
| --- | --- |
| **Release date and version** of the next update | `src/data/next-release.json` (`date`, `version`) |
| Status bar on every page (working / not working / update out) | `src/data/status.json` |
| Highlights for the next release (What's new) | `src/data/next-release.json` |
| Discord member count, links, fake domains | `src/data/site.json` |
| A community pack | `packs/<id>.json` in [fleasion/packs](https://github.com/fleasion/packs) (set `"hidden": true` to take one down) |

### Changing the release date

The date is set in one place: `date` in `src/data/next-release.json`, as `YYYY-MM-DD` (for example `"2026-12-25"`). Set it to `null` if there's no date yet, and the site says "soon" instead. The status bar, its countdown, the download page notice, the FAQ and What's new all pick it up. Don't type the date into `status.json`: write `{when}` there and it becomes "on 25 December" or "soon". `{version}` works the same way.

When the release is out, set `"released": true` in `next-release.json` and `"state": "working"` in `status.json`.

Downloads, file sizes, SHA-256 checksums, download totals and the release history come from GitHub Releases automatically every time the site builds. It also rebuilds once a day.

## Community packs

Packs live in their own repository, [fleasion/packs](https://github.com/fleasion/packs), so pack reviewers can be given access there without access to this one. It holds the pack data, screenshots, the **Submit a pack** and **Report a pack** forms, and the bot that checks submissions and publishes them once a contributor adds the `approved` label. Its README explains the review steps.

Every build fetches that repository into `packs-data/` (`scripts/sync-packs.ts`, ignored by git). The `Watch packs` workflow checks every 15 minutes whether it has changed since the last deploy and rebuilds the site if so. For an immediate rebuild, the packs repository can dispatch `packs` to this one with a token (see its README).

To build against a local checkout of the packs repository, set `PACKS_DIR`, for example `PACKS_DIR=../fleasion-packs bun run build`.

## Rebuild after a Fleasion release

Add this to the Fleasion release workflow, with a token that can write to this repository:

```bash
gh api repos/fleasion/fleasion.github.io/dispatches -f event_type=release
```

## Local development

Needs Node 22.

```bash
bun install
bun run dev      # http://localhost:4321
bun run build    # outputs to dist/
```

## One-time setup

In **Settings > Pages**, set **Source** to **GitHub Actions**.
