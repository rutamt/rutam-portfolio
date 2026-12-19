# Roadmap

Visuals to capture for each project are listed in [VISUALS.md](VISUALS.md).

Goal: replace rutam.lovable.app with a fast, recruiter-first portfolio on Cloudflare Workers that Rutam can extend by adding one file per project.

Owner key: **AI** = an agent running the plan · **R** = Rutam

---

## Phase 0: Foundations ✅ done (2026-12-19)
- [x] Install and audit project skills (`.claude/skills/`, provenance in `SOURCES.md`)
- [x] Migrate content from the resume and rutam.lovable.app
- [x] Approve the stack (Astro static, MDX content, plain CSS, Cloudflare; hosting later moved from Pages to Workers)
- [x] Explore designs and pick **D3 Workspace** (`design/reference/workspace.html`)
- [x] Write the spec: `docs/superpowers/specs/2026-12-19-portfolio-design.md`
- [x] Set up the git repository, `.gitignore`, and the cross-AI guide `AGENTS.md`

## Phase 1: Build the site (AI, Sonnet, runs the plan)
Plan: `docs/superpowers/plans/2026-12-19-portfolio-build.md`. Each task ends green and committed on branch `feat/portfolio`.

| Milestone | Plan tasks | Done when |
|---|---|---|
| M1 Toolchain | 1 | `npm test` runs; empty site builds |
| M2 Design system | 2 | Tokens, tabs header, theme toggle match the D3 reference |
| M3 Content engine | 3–4 | Schema validates; six projects migrated; template exists |
| M4 Workspace | 5 | File tree + pane layout on every page, mobile disclosure |
| M5 Pages | 6–9 | Home (with preview), projects index + filter, case study, about, 404, SEO |
| M6 Quality | 10 | axe clean in both themes, 320px OK, Lighthouse ≥ 95, Impeccable audit applied |
| M7 Handoff | 11 | README, CI workflow, `AGENTS.md` verified against the real code |

**Blocking input from R before Task 9:** `docs/source/resume-general.pdf`, a general resume without a phone number.

## Phase 2: Content completion (R, with AI help)
- [ ] Review all six case studies for accuracy (`content/projects/*.mdx`)
- [ ] Resolve every `TODO(rutam)`: `grep -rn "TODO(rutam)" content src`
- [ ] RTLMake screenshot → `public/projects/rtlmake/cover.png` + `coverImage`/`coverAlt`
- [ ] Optional: a cover image or diagram for the RISC-V core and UART
- [ ] Read the home page as a recruiter would in 90 seconds; tighten any line that isn't concrete

## Phase 3: Launch (R)
- [ ] Create an empty GitHub repo and push `main` and `feat/portfolio`; merge the branch via a PR (CI must pass)
- [ ] Cloudflare → Workers & Pages → import the repo with the settings in `README.md` (build `npm run build`, deploy `npx wrangler deploy`, `SITE_URL=https://rutam.app`)
- [ ] Buy `rutam.app` and add it as a custom domain on the Worker
- [ ] Smoke-test the production URL: all pages, resume download, both themes, phone
- [ ] Point the LinkedIn and resume links to the new site; retire rutam.lovable.app

## Phase 4: After launch (as needed)
- [ ] Add project pages for the VIP Simon game and the anti-spark PCB (one MDX file each; see `AGENTS.md`)
- [ ] Optional: Cloudflare Web Analytics (cookie-free; one toggle in the Cloudflare dashboard)
- [ ] Optional: per-project Open Graph images
- [ ] Quarterly: update experience in `src/data/profile.ts` and the resume PDF
