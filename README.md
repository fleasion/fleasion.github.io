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
| A community pack | `src/data/packs/<id>.json` (set `"hidden": true` to take one down) |

### Changing the release date

The date is set in one place: `date` in `src/data/next-release.json`, as `YYYY-MM-DD` (for example `"2026-12-25"`). Set it to `null` if there's no date yet, and the site says "soon" instead. The status bar, its countdown, the download page notice, the FAQ and What's new all pick it up. Don't type the date into `status.json`: write `{when}` there and it becomes "on 25 December" or "soon". `{version}` works the same way.

When the release is out, set `"released": true` in `next-release.json` and `"state": "working"` in `status.json`.

Downloads, file sizes, SHA-256 checksums, download totals and the release history come from GitHub Releases automatically every time the site builds. It also rebuilds once a day.

## Community packs

Anyone can submit a pack with the **Submit a pack** issue form. Publishing takes a contributor's approval:

1. When the issue is opened or edited, the `Pack submission` workflow checks the config link (must be JSON on GitHub) and the screenshot, and comments with the result. Passing submissions get the `awaiting-review` label.
2. A contributor with triage access or above reviews the pack and adds the `approved` label. The workflow checks it again, commits the pack to `main`, redeploys and closes the issue.

Editing an issue removes `approved`, so changes are always reviewed again. Reports come in through the **Report a pack** form.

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
