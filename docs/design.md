# GitHub profile (haq2682) design

## Intent
A GitHub profile README in the ahkOS cyberpunk style. Anyone reading it (founders, hiring
managers, recruiters) should leave knowing that he focuses on outcomes and builds AI-powered, scalable software and apps,
and how to work with him.

## Goals
- Same look as ahkOS: classic theme colours, Tektur / Chakra Petch / Share Tech Mono, insignia, neon frames, glitch and scanline motion.
- Content comes from the ahkOS database (Option C): profile, experience, projects, project skills, skill tree. Adding or editing in Studio updates GitHub on the next daily run.
- Clear ways to work together: full-time role, contract or freelance, AI integration, scale and modernize.
- Works on the GitHub mobile app (SVGs scale down; key copy also exists as real text).

## Non-goals / anti-goals
- No third-party stats services (they break). Stats come from the GitHub API inside our own workflow.
- No inflated claims (1+ years experience is shown as it is in the database).
- No email address on the page (owner did not ask for it); contact goes through the portfolio, LinkedIn and Upwork.
- Not a wall of 50 badges.

## Approaches considered
A. Static animated SVGs + public stats service. Simplest, but breaks when the service is down and never updates.
B. A + daily workflow that redraws stats and contribution grid.
C. B + project, skill, experience and profile cards generated from the ahkOS database. **Chosen by the owner.**

## How it works
- `scripts/build.mjs` (Node 20, no dependencies) reads Supabase with the public anon key (public-read RLS) and the GitHub GraphQL API, then writes SVGs to `generated/` and rewrites the marked blocks of `README.md`.
- `profile.config.mjs` holds the hand-written copy (pitch, engagement models, featured project order, portfolio URL).
- `.github/workflows/refresh.yml` runs daily and on demand, and commits changes only when something changed.
- Fonts are subset to Latin and embedded in each SVG (GitHub images cannot load web fonts). Animations honour `prefers-reduced-motion`.

## Sections
1. Boot header: insignia, name glitch, role line, OPEN TO OPPORTUNITIES chip, location and time zone.
2. Link buttons: portfolio, LinkedIn, Upwork, Fiverr.
3. Outcome-focused pitch (real text).
4. "What I deliver": four capability cards.
5. Engagement models (real text table).
6. Featured projects (LIVE), one card per project with screenshot, skills, link.
7. Currently building (IN DEVELOPMENT / PLANNED): the AI and agentic work.
8. Tech stack panel grouped like the Skill Tree (top skills per group by rank).
9. Experience timeline.
10. Activity: stats + neon contribution grid.
11. Footer call to action.

## Owner's open items
- Live portfolio URL (placeholder until given).
- Repository secrets `SUPABASE_URL` and `SUPABASE_ANON_KEY` for the workflow.
