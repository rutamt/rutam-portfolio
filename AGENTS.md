# AGENTS.md: guide for AI assistants working on this repo

> If you are an AI assistant (Claude, ChatGPT, Gemini, Cursor, Copilot…), read this file before changing anything.
> Build status: the site is built (plan: `docs/superpowers/plans/2026-12-19-portfolio-build.md`). What's left before launch is in `docs/ROADMAP.md`.

## What this site is

The engineering portfolio of **Rutam Tasgaonkar**, a Purdue computer-engineering student who does RTL design (Verilog/SystemVerilog, FPGA) and builds EDA tools.

- **Audience:** hardware recruiters, who give it about **90 seconds**. Every change should help them see *who, what, proof, contact* faster. Lead with concrete outcomes, never adjectives.
- **Design ("Workspace"):** the site looks like a code editor. A normal header (RT logo, Home, Projects, Resume) sits above a left file tree (`about/readme.md` is home and `about/resume.pdf` opens the viewer, then every project under `projects/`; it scrolls with the page) and a right pane that shows the page. A Mac- or Windows-style title bar (chosen by the visitor's OS) names the open file; there are no file tabs. The header shows the name on every page except home, where the h1 already does. Status words are never colored; only their dot is. The colors are the dark theme of Rutam's tool RTLMake, plus a derived light theme. The fonts are IBM Plex Sans, Plex Sans Condensed (headings), and Plex Mono (technical labels only). The name in the header is Space Grotesk.
- **Repetition rule:** say each thing once. Contact icons live only in the footer, there is no About page (its Education and personal line are on Home), and case studies state their toolchain once (keywords and run summary, not a `Toolchain:` sentence).
- **Stack:** Astro (static output), MDX content, plain CSS variables, a few lines of vanilla JS, and Cloudflare Workers hosting (static assets only).
- **Full design rules:** `docs/superpowers/specs/2026-12-19-portfolio-design.md`. The design mockups live in `design/` on Rutam's machine only (git-ignored).

## Hard rules

1. **Never invent facts.** No made-up metrics, dates, project details, or code presented as Rutam's. If information is missing, leave `{/* TODO(rutam): … */}` and ask.
2. **Never publish:** a phone number, GPA, graduation year, or an "open to work / looking for internships" line. Never publish `docs/source/` (it's private and git-ignored).
3. **No hardcoded projects in components.** Projects exist only as files in `content/projects/`.
4. **Use tokens, not hex values.** Colors live only in `src/styles/tokens.css`. The two exceptions are `public/favicon.svg` and the code-color overrides in `astro.config.mjs`.
5. **Keep it accessible:** WCAG AA contrast, visible focus, one `h1` per page, `prefers-reduced-motion` respected.
6. **Links that leave the site** get `target="_blank" rel="noopener"` (links in case-study text get it from `ContentLink.astro`).
7. **Style rules:** sentence case (no ALL-CAPS), no `→` on links, no gradients/shadows/card grids, and monospace only for the title bar, tree, dates, tags, status, and code.
8. **Run `npm test` before you say you're done.**

## Commands

| Command | What it does |
|---|---|
| `npm install` | install dependencies (Node 22, see `.node-version`) |
| `npm run dev` | local dev server at http://localhost:4321 |
| `npm run build` | type-check + build to `dist/` (fails on bad project frontmatter) |
| `npm run preview` | serve the built site |
| `npm test` | unit tests + build + browser tests (Playwright) |

## Add a new project

1. **Copy the template:** `content/projects/_template.mdx` → `content/projects/<slug>.mdx`. The slug is lowercase-with-dashes and becomes the URL `/projects/<slug>`.
2. **Fill in the frontmatter** (the build fails with a clear message if something's wrong):

   | Field | Required | Example / notes |
   |---|---|---|
   | `title` | yes | `5-Stage Pipelined RISC-V Core` |
   | `date` | yes | `2026-07-01`: the start date; sets the order (newest first) |
   | `summary` | yes | ≤ 200 chars, plain text, outcome first |
   | `highlight` | yes | ≤ 40 chars, one concrete proof: `1,000+ visitors`, `Verified on all 256 inputs` |
   | `tags` | yes | `[Verilog, FPGA, Vivado]`: these become filter buttons and keywords |
   | `role` | yes | `Solo`, or e.g. `Team of 4, controller lead` |
   | `runSummary` | no | up to 4 `{ label, value }` rows (label ≤ 16, value ≤ 90 chars) shown as the case study's "run summary"; restate facts from the body only |
   | `status` | yes | `live` (pink) · `hardware` (green) · `simulation` (blue) · `wip` (yellow) |
   | `statusLabel` | no | overrides the label, e.g. `runs on FPGA` |
   | `fileName` | no | the name shown in the file tree; default `<slug_with_underscores>.sv` if tagged SystemVerilog, else `.v`; e.g. `rtlmake.tsx` |
   | `githubUrl` / `liveUrl` | no | full URLs; the links only appear if set |
   | `featured` | no | `true` = shown on the home page and listed first in the tree (keep it to about 3) |
   | `rank` | no | order among featured projects or a project's add-ons, `1` first; unranked ones follow, newest first |
   | `liveLabel` | no | link text for `liveUrl`; default `Live site` |
   | `draft` | no | `true` hides it from the production build |
3. **Write the body** under the four headings `## Problem`, `## Architecture`, `## Solution`, `## Results`. Use fenced code blocks with a language (```` ```verilog ````) and keep snippets ≤ 25 lines. Open the fence as ```` ```verilog title="file.v" source="https://github.com/…" ````, which adds the file name and Source link above the code.
4. **Add images**, if any, to `public/projects/<slug>/` and reference them as `/projects/<slug>/<file>`. Start the body with `## Problem`, never an image, and put each image or video in `<Figure src="…" alt="…">Caption.</Figure>` (add `rtlmake` to a diagram drawn in RTLMake).
5. **Run** `npm run dev` to preview, then `npm test`, then commit and push. Cloudflare redeploys `main` automatically.

**Add-ons.** A file at `content/projects/<parent>/<name>.mdx` is a child of `<parent>.mdx`: it nests under it in the file tree (an `add-ons` list that starts open only on the parent's page and its add-ons' pages, until the visitor opens or closes it; that choice is then kept), lives at `/projects/<parent>/<name>`, and is linked from the parent's page. Start its `title` with the parent's name (`RTLMake share links`); the parent's page drops that prefix from its links. It is left out of the project list, Home, tag filters, counts and "next" links. Its images go in `public/projects/<parent>/<name>/`.

To remove a project, delete its `.mdx` file and its `public/projects/<slug>/` folder. To hide one temporarily, set `draft: true`.

## Edit any part of the site

| To change… | Edit |
|---|---|
| Name, role line, bio, location, GitHub/LinkedIn/email | `src/data/profile.ts` → `profile` |
| Tag filter buttons on /projects | `src/data/profile.ts` → `filterTags` |
| Headshot on Home | photos in `public/`: `headshot.jpg` (dark theme, or both) and optional `headshot-light.jpg` (light theme); `.png` / `.webp` also work. The hero shows it, framed like a file, only when a photo exists (`src/lib/headshot.ts`, `src/components/Headshot.astro`) |
| The personal line under Education on Home | `src/data/profile.ts` → `profile.outside` |
| Experience entries | `src/data/profile.ts` → `experience` (`points` are the bullets; `start`/`end` as `YYYY-MM`, `end: null` = now) |
| Education | `src/data/profile.ts` → `education` |
| Skills | `src/data/profile.ts` → `skills` |
| Resume PDF | replace `public/resume/Rutam_Tasgaonkar_Resume.pdf` (keep the filename) |
| Resume viewer (the Vivado-style PDF viewer) | `src/pages/resume.astro` + `src/scripts/resume-viewer.ts`; helpers in `src/lib/pdf.ts`; styles under `.pdfv` in `global.css` |
| Colors (both themes) | `src/styles/tokens.css` |
| Fonts, base text, links, focus ring, code blocks | `src/styles/global.css` (fonts are imported in `src/layouts/BaseLayout.astro`) |
| Header and RT logo | `src/components/Header.astro` (the mark is repeated in `public/favicon.svg`); active-link rules in `src/lib/nav.ts` |
| Light/dark toggle | `src/components/ThemeToggle.astro` (+ the inline script in `BaseLayout.astro`) |
| File tree (sidebar) | `src/components/FileTree.astro`; ordering and file names in `src/lib/projects.ts` (`treeOrder`, `treeFileName`) |
| Status labels and colors | `src/lib/projects.ts` (`statusLabel`) + `.dot`/`.status` rules in `src/styles/global.css` |
| Page frame (tree + pane) | `src/layouts/WorkspaceLayout.astro` |
| `<head>`, meta tags, skip link, footer | `src/layouts/BaseLayout.astro`, `src/components/Footer.astro` |
| Home page | `src/pages/index.astro` |
| Projects list + tag filter | `src/pages/projects/index.astro`, `src/components/ProjectRow.astro`, `src/components/TagFilter.astro`, `src/scripts/project-filter.ts` |
| Case-study page layout | `src/pages/projects/[...slug].astro` |
| 404 page | `src/pages/404.astro` |
| Redirects (the old `/about` goes home) | `public/_redirects` |
| Allowed frontmatter fields | `src/content.config.ts` (also update `_template.mdx`, this file, and `src/lib/projects.ts`) |
| Site URL (canonical links, sitemap) | `SITE_URL` build variable on Cloudflare; default in `astro.config.mjs` |
| Security/cache headers | `public/_headers` |
| Favicon | `public/favicon.svg`; `favicon.ico`, `favicon-96.png` and `apple-touch-icon.png` are rendered from it (`rsvg-convert`), so regenerate them when the mark changes |
| robots.txt | `src/pages/robots.txt.ts` (generated, so the sitemap line follows `SITE_URL`) |
| Code-block colors | `markdown.shikiConfig` in `astro.config.mjs`; if a change there doesn't show up, delete `node_modules/.astro` and rebuild; filename header and line numbers: `src/lib/code-frame.ts` + `global.css` |

After any edit, run `npm test`. If you change behavior, update or add a test in `tests/unit/` (pure logic) or `tests/e2e/` (pages).

## Deploy (Cloudflare Workers)

Workers Builds: build command `npm run build` · deploy command `npx wrangler deploy` · build variable `SITE_URL=https://rutam.app` · production branch `main`. Node comes from `.node-version`. `wrangler.jsonc` serves `dist/` as static assets (no adapter, no Worker script).

## Where things are

```
content/projects/      one .mdx per project (+ _template.mdx)
public/                static files: projects/<slug>/ images, resume/, favicon, _headers
src/data/profile.ts    everything about Rutam that isn't a project
src/lib/               pure logic (tested): projects, nav, format
src/styles/            tokens.css (colors), global.css (base styles)
src/layouts/           BaseLayout, WorkspaceLayout
src/components/        UI pieces
src/pages/             routes
tests/                 unit (Vitest) and e2e (Playwright)
docs/                  spec, plan, roadmap; docs/source is private and git-ignored
design/                mockups, local only (git-ignored, not on GitHub)
.claude/skills/        AI skills used to build this: not tracked; SOURCES.md says where to reinstall them from
```
