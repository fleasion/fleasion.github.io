# fleasion.github.io

The official Fleasion website: <https://fleasion.github.io/>. Built with [Astro](https://astro.build) and [UnoCSS](https://unocss.dev) (Wind4 preset, Iconify icons), run with [Bun](https://bun.sh), and deployed to GitHub Pages by GitHub Actions. Colours, fonts and shared classes such as `btn` and `glass` live in `uno.config.ts`.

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
