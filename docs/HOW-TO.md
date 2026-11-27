# Updating the profile

- **Projects, skills, experience, headline, status, contact links:** edit them in ahkOS Studio. The profile picks them up on the next daily run, or press **Actions > Refresh profile > Run workflow** on GitHub for an instant update.
- **Pitch, capability cards, tech stack, ways to work, footer, buttons:** edit `profile.config.mjs` and push. The workflow rebuilds on push.
- **Portfolio link:** `portfolioUrl` in `profile.config.mjs` (https://ahkos.vercel.app). Project cards and the "AHKOS PORTFOLIO" button open ahkOS directly.
- **Which projects show where:** `featuredStatuses` (big cards) and `buildingStatuses` (Currently building list) match the project status set in Studio.

## Run it locally

```
SUPABASE_URL=... SUPABASE_ANON_KEY=... GITHUB_TOKEN=$(gh auth token) node scripts/build.mjs
scripts/preview-readme.sh preview.png   # renders README.md like GitHub and screenshots it (also writes preview.html)
```

## Repository secrets (Settings > Secrets and variables > Actions)

- `SUPABASE_URL`: the ahkOS Supabase project URL.
- `SUPABASE_ANON_KEY`: the public anon key (the same one the website ships to browsers; it can only read public tables).

## Tech stack icons

Icons live in `assets/icons/` (80px PNGs, about 1-3 KB each). To add one, shrink a logo to 80px, save it there as `<name>.png`, and add `["Display name", "<name>"]` to a group in `techStack` in `profile.config.mjs`. Dark logos (like Django or Pandas) were recoloured white so they show on the dark panel.
