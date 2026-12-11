# Whimsy by Rashmi

Mobile-first jewellery catalogue with WhatsApp checkout. Next.js + Sanity + Vercel (all free tier).

**Live:** https://whimsy-by-rashmi.vercel.app

<p align="center">
  <img src=".github/screenshots/desktop-home.png" width="72%" alt="Whimsy catalogue on desktop" />
  &nbsp;
  <img src=".github/screenshots/mobile-home.png" width="22%" alt="Whimsy catalogue on a phone" />
</p>

## Develop

```bash
nvm install            # picks Node from .nvmrc
pnpm run setup         # corepack enable && pnpm install
cp .env.example .env.local   # fill in values (see docs)
pnpm dev               # site at :3000, admin at :3000/studio
```

Note: it must be `pnpm run setup` — plain `pnpm setup` collides with pnpm's built-in command.

## Test

```bash
pnpm test          # unit + component (Vitest)
pnpm test:e2e      # Playwright (needs seeded Sanity data)
pnpm typecheck
```

## Import catalogue

```bash
pnpm run import -- --csv products.csv --photos ./photos [--dry-run]
```

Note: it must be `pnpm run import` — plain `pnpm import` collides with pnpm's built-in command.

CSV columns: `name,price,compareAtPrice,category,sizes,quantity,photo`
(sizes pipe-separated: `6|7|8` — empty = free size)

Note: re-running the import overwrites quantity edits made in the Studio since the last run.

## Deploy checklist (Vercel)

Env vars to set on the Vercel project:

- `NEXT_PUBLIC_SANITY_PROJECT_ID`
- `NEXT_PUBLIC_SANITY_DATASET`
- `NEXT_PUBLIC_SITE_URL`
- `SANITY_REVALIDATE_SECRET`
- `SANITY_API_WRITE_TOKEN` — import script only — do NOT add to Vercel

Sanity webhook (content freshness):

- URL: `https://<domain>/api/revalidate`
- Dataset: `production`
- Filter: `_type in ["product","category","siteSettings"]`
- Secret: value of `SANITY_REVALIDATE_SECRET`

This webhook is the sole content-freshness mechanism — without it, published Studio changes won't show up on the site until the next deploy.

## Key docs

- Spec: docs/superpowers/specs/2026-07-05-whimsy-by-rashmi-design.md
- Plan: docs/superpowers/plans/2026-07-05-whimsy-by-rashmi.md
- Admin guide: docs/RUNBOOK-for-rashmi.md
