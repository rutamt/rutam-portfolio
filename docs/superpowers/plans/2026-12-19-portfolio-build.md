# Portfolio Build Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task (intended model: Sonnet). Steps use checkbox (`- [ ]`) syntax for tracking. Project skills live in `.claude/skills/`: load **frontend-design** before Task 2 and **impeccable** in Task 10. Read `AGENTS.md` first.

**Goal:** Build Rutam Tasgaonkar's static, accessible, light/dark "Workspace" portfolio from file-based MDX projects, ready for Cloudflare Pages.

**Architecture:** Astro static site. Projects are a content collection loaded from `content/projects/*.mdx` and validated by Zod. Every page renders inside `WorkspaceLayout`: a file-tab header, then a framed workspace with a project file tree (left) and a content pane (right). All list, sort, filter, and naming logic is pure TypeScript in `src/lib/` (Vitest). Components only render. Client JS is limited to the theme toggle, the home preview pane, and the projects tag filter, all progressive enhancement.

**Tech Stack:** Astro (latest stable) + `@astrojs/mdx` + `@astrojs/sitemap` + `@astrojs/check`, TypeScript strict, plain CSS, Fontsource (`@fontsource/ibm-plex-sans`, `@fontsource/ibm-plex-sans-condensed`, `@fontsource/ibm-plex-mono`), Vitest, Playwright + `@axe-core/playwright`, Node 22.

**Spec:** `docs/superpowers/specs/2026-12-19-portfolio-design.md`. Read it fully before Task 1. `§` references below point into it. **Visual reference:** open `design/explorations/v3/d3-workspace.html` in a browser and read `design/explorations/v3/base.css`; the built site must look like that page. Where the reference and the spec disagree, the spec wins.

## Global Constraints

- Node `22` (`.node-version`). Astro latest stable. Content APIs: `defineCollection`, `glob` from `astro/loaders`, `z` from `astro/zod`, `getCollection`, `render`, `entry.id` = slug.
- `output: 'static'`, `build.format: 'file'`, `trailingSlash: 'never'`. No adapter, no Tailwind, no UI framework, no CSS-in-JS, no runtime third-party requests (fonts self-hosted).
- Content lives in repo-root `content/projects/`; images live in `public/projects/<slug>/`; files prefixed `_` are never loaded.
- Colors are exactly §3.2 (both themes); type is exactly §3.3; layout is exactly §3.4/§3.5. Component CSS uses tokens only, with no raw hex outside `src/styles/tokens.css` and `public/favicon.svg`.
- Copy rules (§3.7): sentence case; no `text-transform: uppercase`; no `→` on links; no `·`-joined metadata; no numbered markers; **no GPA, no graduation year, no availability line, no phone number**.
- Never invent project facts, numbers, or code. Use only §6.
- WCAG 2.2 AA; `prefers-reduced-motion` disables all animation.
- The git repo already exists on `main`. Work on branch `feat/portfolio` (create it in Task 1). Commit after every task with a conventional-commit message. **Never push. Never add a remote.**
- Every task ends with `npm run test:unit` passing; from Task 2 on, `npm run build` passes too.
- If a step is blocked (missing file, failing tool after 2 attempts), stop and report; do not improvise around the spec.

## Review Focus

1. **Tag normalization:** `RISC-V` → `risc-v`, `SystemVerilog` → `systemverilog`, `EDA Tools` → `eda-tools`; `Verilog` and `verilog` merge into one filter button. Pinned in Task 3 (`tagSlug`, `collectTags`).
2. **Stale links:** `/projects?tag=gone` shows all projects with "All" pressed; `/#not-a-project` shows the readme pane. Neither throws. Pinned in Task 3 (`parseTagParam`, `slugFromHash`), Task 6, and Task 7 e2e.
3. **Missing optional fields:** RTLMake has no `githubUrl` and no `coverImage`; its pages render with no empty link slots and no broken `<img>`. Pinned in Task 8 e2e.
4. **Blocked `localStorage`:** the theme still toggles for the session; no page error. Pinned in Task 2 e2e.
5. **320px phone:** the tree collapses into a closed `<details>`, the tabs scroll, and no page scrolls horizontally. Pinned in Task 5 and Task 10 e2e.

---

## File Structure

```
.node-version  astro.config.mjs  package.json  tsconfig.json  vitest.config.ts  playwright.config.ts
README.md  AGENTS.md (exists; verify in Task 11)  CLAUDE.md (exists)  .github/workflows/ci.yml
content/projects/_template.mdx              # copy-me template (ignored by loader)
content/projects/<slug>.mdx                 # six projects (Task 4)
public/_headers  public/favicon.svg  public/robots.txt
public/projects/<slug>/.gitkeep
public/resume/Rutam_Tasgaonkar_Resume.pdf   # Task 9, from docs/source/resume-general.pdf
src/content.config.ts                       # schema
src/data/profile.ts                         # identity, links, experience, education, skills, about prose
src/lib/projects.ts                         # pure project logic
src/lib/format.ts                           # dates
src/lib/nav.ts                              # active tab + hash parsing
src/lib/content.ts                          # the only getCollection() call site
src/styles/tokens.css  src/styles/global.css
src/layouts/BaseLayout.astro                # <head>, theme script, skip link, Tabs, Footer
src/layouts/WorkspaceLayout.astro           # BaseLayout + workspace frame (FileTree + pane slot)
src/components/Tabs.astro  ThemeToggle.astro  Footer.astro
src/components/FileTree.astro  StatusChip.astro  Crumb.astro  Keywords.astro
src/components/ProjectRow.astro  ProjectPreview.astro  TagFilter.astro
src/components/ExperienceList.astro  SkillsList.astro
src/scripts/preview.ts  src/scripts/project-filter.ts
src/pages/index.astro  src/pages/projects/index.astro  src/pages/projects/[slug].astro
src/pages/about.astro  src/pages/404.astro
tests/unit/*.test.ts  tests/e2e/*.spec.ts
```

---

### Task 1: Toolchain scaffold

**Files:** Create `package.json`, `astro.config.mjs`, `tsconfig.json`, `.node-version`, `vitest.config.ts`, `playwright.config.ts`, `src/pages/index.astro` (placeholder), `tests/unit/smoke.test.ts`.

**Interfaces — Produces** npm scripts:
`dev` = `astro dev` · `build` = `astro check && astro build` · `preview` = `astro preview` · `test:unit` = `vitest run` · `test:e2e` = `playwright test` · `test` = `npm run test:unit && npm run build && npm run test:e2e`

- [ ] **Step 1:** `git checkout -b feat/portfolio`.
- [ ] **Step 2:** Scaffold Astro in a scratch dir (`npm create astro@latest -- --template minimal --typescript strict --no-git --install --yes`), then copy its files into the repo root without overwriting `README.md`, `.gitignore`, `AGENTS.md`, `CLAUDE.md`, `docs/`, `design/`, `.claude/`. Then `npx astro add mdx sitemap --yes`, `npm i @fontsource/ibm-plex-sans @fontsource/ibm-plex-sans-condensed @fontsource/ibm-plex-mono`, `npm i -D @astrojs/check typescript vitest @playwright/test @axe-core/playwright yaml`, `npx playwright install chromium`. Write `.node-version` containing `22`.
- [ ] **Step 3:** `astro.config.mjs`: `site: process.env.SITE_URL ?? 'https://rutam-portfolio.pages.dev'`, `output: 'static'`, `trailingSlash: 'never'`, `build: { format: 'file' }`, `integrations: [mdx(), sitemap()]`, `markdown.shikiConfig = { themes: { light: 'github-light', dark: 'github-dark-dimmed' }, defaultColor: false }`.
- [ ] **Step 4:** `vitest.config.ts`: include `tests/unit/**/*.test.ts`, environment `node`. `playwright.config.ts`: `testDir: 'tests/e2e'`, project `chromium`, `use.baseURL: 'http://localhost:4321'`, `webServer: { command: 'npm run preview -- --port 4321', port: 4321, reuseExistingServer: !process.env.CI }`.
- [ ] **Step 5:** `tests/unit/smoke.test.ts` asserts `1 + 1 === 2`. Run `npm run test:unit` (1 passed) and `npm run build` (exit 0).
- [ ] **Step 6:** Commit `chore: scaffold astro, vitest, playwright`.

---

### Task 2: Design tokens, base layout, tabs, theme

Load **frontend-design** first. Implements §3.2, §3.3, §3.5 (tabs), §3.6.

**Files:** Create `src/styles/tokens.css`, `src/styles/global.css`, `src/layouts/BaseLayout.astro`, `src/components/Tabs.astro`, `src/components/ThemeToggle.astro`, `src/components/Footer.astro`, `src/data/profile.ts`, `src/lib/nav.ts`. Modify `src/pages/index.astro`. Test: `tests/unit/nav.test.ts`, `tests/e2e/theme.spec.ts`.

**Interfaces — Produces:**
- `src/data/profile.ts`:
  ```ts
  export const profile: { name: string; role: string; bio: string; location: string;
    links: { github: string; linkedin: string; email: string }; resumePath: string; about: string[] };
  export interface ExperienceItem { role: string; org: string; start: string; end: string | null; summary: string } // 'YYYY-MM'
  export const experience: ExperienceItem[];
  export const education: { school: string; degree: string; coursework: string[] };
  export interface SkillGroup { label: string; items: string[] }
  export const skills: SkillGroup[];
  ```
  Values verbatim from §6; `about` holds ≤3 paragraphs written from §6 "About prose"; `resumePath = '/resume/Rutam_Tasgaonkar_Resume.pdf'`.
- `src/lib/nav.ts`: `export type TabId = 'top' | 'projects' | 'about'; export function activeTab(pathname: string): TabId | null;`
- `BaseLayout` props `{ title: string; description: string }`. It renders: meta, canonical from `Astro.site`, OG title/description, `<link rel="icon" href="/favicon.svg">`, the inline no-flash theme script, the skip link (`Skip to content` → `#main`), `<Tabs/>`, a `<slot/>`, and `<Footer/>`. It imports the fonts (`@fontsource/ibm-plex-sans/{400,500,600}.css`, `@fontsource/ibm-plex-sans-condensed/{600,700}.css`, `@fontsource/ibm-plex-mono/{400,500}.css`) and both stylesheets.
- `Tabs`: links `top.sv` (/), `projects/` (/projects), `about.md` (/about), `resume.pdf` (profile.resumePath, with `download` and the 13px download-arrow SVG from the reference), and `ThemeToggle` at the far right. The active tab, via `activeTab(Astro.url.pathname)`, gets `aria-current="page"`. It's wrapped in `<header><nav aria-label="Main">`.
- Theme contract: `<html data-theme="light|dark">`, `localStorage` key `theme`. The toggle button's text is the target theme and its `aria-label` is `Switch to light theme` / `Switch to dark theme`.
- `Footer`: `© {year} Rutam Tasgaonkar` plus GitHub / LinkedIn / Email links.

- [ ] **Step 1: Failing tests.** `tests/unit/nav.test.ts`: `activeTab('/')` → `'top'`; `'/projects'` → `'projects'`; `'/projects/rtlmake'` → `'projects'`; `'/about'` → `'about'`; `'/about/'` → `'about'`; `'/projects.html'` → `'projects'`; `'/404'` → `null`. `tests/e2e/theme.spec.ts`:
  - dark system scheme → `html[data-theme="dark"]`;
  - light scheme → click `Switch to dark theme` → dark → reload → still dark;
  - with `addInitScript` making `window.localStorage` throw on access: click toggle → theme flips, zero `pageerror`;
  - first Tab press focuses `Skip to content`;
  - on `/`, the `top.sv` link has `aria-current="page"`.
- [ ] **Step 2:** `npm run test:unit` → FAIL; `npm run build && npx playwright test theme` → FAIL.
- [ ] **Step 3: Implement.** `tokens.css` = the §3.2 table as `:root,[data-theme="dark"]{…}` and `[data-theme="light"]{…}`, plus `--font-sans: 'IBM Plex Sans', system-ui, sans-serif; --font-cond: 'IBM Plex Sans Condensed', 'IBM Plex Sans', sans-serif; --font-mono: 'IBM Plex Mono', ui-monospace, monospace; --container: 72rem; --measure: 40rem;`. `global.css` = minimal reset, body per §3.3, `a` in `--accent` with `text-underline-offset:.2em`, `:focus-visible{outline:2px solid var(--accent);outline-offset:3px}`, `.mono`, `.wrap` (container + `clamp(1rem,4vw,2.5rem)` padding), `.btn` (§3.5), Shiki dual-theme rules (`.astro-code,.astro-code span{color:var(--shiki-light)}` / `[data-theme=dark] .astro-code, [data-theme=dark] .astro-code span{color:var(--shiki-dark)}`; set the block background to `var(--surface)` in both, 1px `--line` border, radius 4px, padding 1rem, `overflow-x:auto`), and the reduced-motion kill switch. Port the tab styles from `base.css` `.tabs`. The inline head script reads `localStorage.theme` in try/catch, falls back to `matchMedia('(prefers-color-scheme: dark)')`, and sets `data-theme` before paint. The toggle writes `localStorage` in try/catch.
- [ ] **Step 4:** Tests → PASS.
- [ ] **Step 5:** Commit `feat: design tokens, tabs header, theme toggle`.

---

### Task 3: Content schema and project logic

**Files:** Create `src/content.config.ts`, `src/lib/projects.ts`, `src/lib/format.ts`, `src/lib/content.ts`. Modify `src/lib/nav.ts`. Test: `tests/unit/projects.test.ts`, `tests/unit/format.test.ts`, extend `tests/unit/nav.test.ts`.

**Interfaces — Produces** (`src/lib/projects.ts`, pure, no `astro:` imports):
```ts
export type Status = 'live' | 'hardware' | 'simulation' | 'wip';
export interface ProjectData { title: string; date: Date; summary: string; highlight: string; tags: string[]; role: string;
  status: Status; statusLabel?: string; fileName?: string; githubUrl?: string; liveUrl?: string;
  featured: boolean; coverImage?: string; coverAlt?: string; draft: boolean }
export interface ProjectLike { id: string; data: ProjectData }
export interface TagInfo { tag: string; slug: string; count: number }
export const STATUS_ORDER: Status[];                       // ['live','hardware','simulation','wip']
export function statusLabel(d: { status: Status; statusLabel?: string }): string;
export function treeFileName(id: string, fileName?: string): string;
export function tagSlug(tag: string): string;
export function sortByDateDesc<T extends ProjectLike>(items: T[]): T[];   // new array; ties → title A→Z
export function visible<T extends ProjectLike>(items: T[], isProd: boolean): T[];
export function featured<T extends ProjectLike>(items: T[]): T[];          // featured only, newest first
export function treeOrder<T extends ProjectLike>(items: T[]): T[];         // featured newest-first, then others newest-first
export function statusesPresent(items: ProjectLike[]): Status[];           // in STATUS_ORDER
export function collectTags(items: ProjectLike[]): TagInfo[];              // dedupe by slug, first-seen display, sorted by slug
export function matchesTag(tags: string[], activeSlug: string | null): boolean;
export function parseTagParam(search: string, knownSlugs: string[]): string | null;
```
`src/lib/format.ts`: `formatMonth(d: Date): string` (UTC, `'2026.07'`); `formatRange(start: string, end: string | null): string` (`'2026.08 – now'` / `'2025.08 – 2026.05'`).
`src/lib/nav.ts` (add): `slugFromHash(hash: string, known: string[]): string | null`.
`src/content.config.ts`: loader `glob({ base: './content/projects', pattern: '**/[^_]*.{md,mdx}' })`; schema = §5 (`date: z.coerce.date()`, `summary: z.string().max(200)`, `highlight: z.string().max(40)`, `tags: z.array(z.string()).min(1)`, `status: z.enum([...])`, URLs `z.string().url().optional()`, `featured`/`draft` default false) with `.refine(d => !d.coverImage || !!d.coverAlt, { message: 'coverAlt is required when coverImage is set' })`.
`src/lib/content.ts`: `getProjects()` → `sortByDateDesc(visible(await getCollection('projects'), import.meta.env.PROD))`. This is the only `getCollection` call site.

- [ ] **Step 1: Failing tests** (in-memory fixtures):
  - `statusLabel({status:'hardware'})` → `'runs on hardware'`; with `statusLabel:'runs on FPGA'` → `'runs on FPGA'`; `'simulation'` → `'verified in sim'`; `'live'` → `'live'`; `'wip'` → `'in progress'`.
  - `treeFileName('alu-8bit')` → `'alu_8bit.sv'`; `treeFileName('rtlmake','rtlmake.tsx')` → `'rtlmake.tsx'`.
  - `tagSlug`: `'RISC-V'`→`'risc-v'`, `'SystemVerilog'`→`'systemverilog'`, `'EDA Tools'`→`'eda-tools'`, `'  C++ '`→`'c-plus-plus'`, `'TypeScript/React'`→`'typescript-react'`.
  - `sortByDateDesc`: 2026-01, 2026-09, 2026-07 → 09, 07, 01; same date → title A→Z; input not mutated.
  - `visible`: draft dropped only when `isProd`.
  - `treeOrder` on [A featured 2026-05, B 2026-09, C featured 2026-09] → [C, A, B].
  - `statusesPresent` on statuses [simulation, live, simulation] → `['live','simulation']`.
  - `collectTags` on `['Verilog','FPGA']`, `['verilog','Tcl']` → `[{tag:'FPGA',slug:'fpga',count:1},{tag:'Tcl',slug:'tcl',count:1},{tag:'Verilog',slug:'verilog',count:2}]`.
  - `matchesTag(['RISC-V'],'risc-v')` true; `(['Verilog'],'fpga')` false; `(['Verilog'],null)` true.
  - `parseTagParam('?tag=fpga',['fpga'])`→`'fpga'`; `('?tag=nope',['fpga'])`→`null`; `('',['fpga'])`→`null`; `('?tag=FPGA',['fpga'])`→`'fpga'`.
  - `slugFromHash('#rtlmake',['rtlmake'])`→`'rtlmake'`; `('#x',['rtlmake'])`→`null`; `('',['rtlmake'])`→`null`.
  - `formatMonth(new Date('2026-07-01'))`→`'2026.07'`; `formatRange('2026-08',null)`→`'2026.08 – now'`.
- [ ] **Step 2:** `npm run test:unit` → FAIL.
- [ ] **Step 3:** Implement. `tagSlug`: trim → lowercase → `+` → `-plus-` → runs of non-`[a-z0-9]` → `-` → trim `-`.
- [ ] **Step 4:** `npm run test:unit` → PASS.
- [ ] **Step 5:** Commit `feat: project schema and list logic`.

---

### Task 4: Project content and template

**Files:** Create `content/projects/_template.mdx`, six `content/projects/<slug>.mdx` (slugs from the §6 table), `public/projects/<slug>/.gitkeep`. Test: `tests/unit/content-files.test.ts`.

- [ ] **Step 1: Failing test.** Read `content/projects/*.mdx` with `node:fs` and parse frontmatter with `yaml`. Assert:
  - the slug set equals the six §6 slugs (excluding `_template`);
  - featured set = `rtlmake`, `riscv-pipelined-core`, `uart-controller`;
  - every frontmatter `highlight` is ≤ 40 chars and every `summary` is ≤ 200 chars;
  - every body contains `## Problem`, `## Architecture`, `## Solution`, `## Results`;
  - no file matches `/\(\d{3}\)\s?\d{3}-\d{4}/` or `/GPA|3\.76|Class of|2029/`.
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3: Write content.** Frontmatter values come exactly from the §6 table (`role: Solo` for all; `statusLabel: runs on FPGA` for the two hardware projects). Each body is 150–400 words, first person, plain language, using §6 facts only, with a `Toolchain:` line in `## Solution`. Snippets: list a repo via `https://api.github.com/repos/rutamt/<repo>/contents`, pick the core module (RISC-V: hazard/forwarding unit; UART: RX FSM; BCD: double-dabble loop; ALU: op case; calculator: display mux), fetch the raw file, and paste ≤ 25 unmodified lines in a ```` ```verilog ```` block followed by `Source: [<file>](<github blob URL>)`. If it can't be fetched, add `{/* TODO(rutam): add a real snippet */}`. RTLMake gets no snippet, plus `{/* TODO(rutam): add public/projects/rtlmake/cover.png and set coverImage + coverAlt */}`. `_template.mdx` contains every §5 key with a one-line comment each and the four section headings with one-line prompts.
- [ ] **Step 4:** `npm run test:unit` → PASS; `npm run build` → exit 0.
- [ ] **Step 5:** Commit `content: migrate six projects and add template`.

---

### Task 5: Workspace layout and file tree

Implements §3.4 and §3.5 (tree, status chip). Port styles from `d3-workspace.html` (`.ws`, `.side-tree`, `.dot`, `.legend`, `.pane`, `.crumb`).

**Files:** Create `src/layouts/WorkspaceLayout.astro`, `src/components/FileTree.astro`, `src/components/StatusChip.astro`, `src/components/Crumb.astro`, `src/components/Keywords.astro`. Modify `src/pages/index.astro` (temporary pane content). Test: `tests/e2e/workspace.spec.ts`.

**Interfaces:**
- Consumes `getProjects`, `treeOrder`, `treeFileName`, `statusesPresent`, `statusLabel`, `profile`.
- Produces:
  - `WorkspaceLayout` props `{ title: string; description: string; currentSlug?: string; previewable?: boolean }`. It wraps `BaseLayout`, renders `<div class="ws">` with `<FileTree/>` and `<div class="pane" id="main" tabindex="-1"><slot/></div>`, and a named slot `after` (rendered below the workspace, used by home).
  - `FileTree` props `{ projects: CollectionEntry<'projects'>[]; currentSlug?: string; previewable?: boolean }`. It renders `<nav aria-label="Project files">` containing a `<details class="tree" open>` whose `<summary>` reads `projects/ ({n} files)`. CSS shows the summary only below 48rem; a 6-line inline script removes `open` when `matchMedia('(max-width: 48rem)')` matches, and without JS it stays open. Each item is `<a href="/projects/{id}" data-slug={id} {aria-current=page if current}>` with a `<span class="dot {status}">` and the file name. With `previewable`, featured items also get `data-preview`. The `more` group links `about.md` and `resume.pdf`. The legend lists `statusesPresent` with their labels.
  - `StatusChip` props `{ status: Status; label: string }`. `Crumb` props `{ path: string }` (mono, `--muted`). `Keywords` props `{ tags: string[] }` (`<ul class="kw mono" aria-label="Keywords">`).

- [ ] **Step 1: Failing e2e** `tests/e2e/workspace.spec.ts`:
  - On `/`, `nav[aria-label="Project files"]` has 6 project links in this order: `rtlmake.tsx`, `riscv_core.sv`, `uart.sv`, `alu_8bit.sv`, `binary_to_bcd.sv`, `fpga_calculator.sv`.
  - The legend contains `live`, `runs on hardware`, and `verified in sim`. (The legend uses the default labels.)
  - At viewport 375×800, the `details.tree` is not open, and clicking its summary reveals the links.
  - At 1280×800, the `rtlmake.tsx` link is visible without scrolling (bounding box bottom < 800).
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3:** Implement. Home temporarily renders `WorkspaceLayout` with `<Crumb path="readme.md"/>` and the h1. Home page-load motion is per §3.6 (tree items stagger via `animation-delay: calc(var(--i) * 30ms)` with `style="--i:{index}"`).
- [ ] **Step 4:** → PASS.
- [ ] **Step 5:** Commit `feat: workspace layout and file tree`.

---

### Task 6: Home (readme pane, preview, experience, skills)

**Files:** Create `src/components/ProjectPreview.astro`, `src/components/ExperienceList.astro`, `src/components/SkillsList.astro`, `src/scripts/preview.ts`. Modify `src/pages/index.astro`. Test: `tests/e2e/home.spec.ts`.

**Interfaces:**
- `ProjectPreview` props `{ project: CollectionEntry<'projects'> }`. It renders `<article class="pv" id="pv-{id}" hidden aria-labelledby>` containing `Crumb path="projects / {file}"`, `<h2 tabindex="-1">`, `StatusChip`, the date (`formatMonth`), the `highlight` (600 weight) and summary, `Keywords`, a `.btn` link `Read the case study` → `/projects/{id}`, and the repo/live links when present. The crumb's `readme.md` part is a button `data-close`.
- `preview.ts`: on click of `[data-preview]`, it calls `preventDefault`, hides `#readme` and every `.pv`, shows `#pv-{slug}`, focuses its `h2`, calls `history.replaceState(null,'','#'+slug)`, and sets `aria-current="true"` on the matching tree link. `[data-close]` restores the readme and clears the hash. On load, `slugFromHash(location.hash, featuredSlugs)` opens that preview. Swaps fade 150ms.

- [ ] **Step 1: Failing e2e** `tests/e2e/home.spec.ts`:
  - `h1` = `Rutam Tasgaonkar`; the text `RTL design & EDA tooling` is visible; links GitHub (`https://github.com/rutamt`), LinkedIn (contains `linkedin.com/in/rutam-tasgaonkar`), and `mailto:tasgaonkar.rutam@gmail.com` are visible.
  - The featured list in the readme shows RTLMake, 5-Stage Pipelined RISC-V Core, UART Controller in that order, each with its highlight (`1,000+ visitors`, …).
  - Clicking `riscv_core.sv` in the tree: URL hash `#riscv-pipelined-core`, a heading `5-Stage Pipelined RISC-V Core` is focused, the link `Read the case study` has href `/projects/riscv-pipelined-core`, and `h1` is hidden. Clicking `readme.md` restores the h1 and the hash is empty.
  - `goto('/#uart-controller')` opens the UART preview; `goto('/#nope')` shows the readme with no page errors.
  - With JS disabled, clicking `uart.sv` navigates to `/projects/uart-controller`.
  - The page body does not contain `GPA`, `3.76`, or `2029`.
  - The `Experience` section lists `SoC Design Engineer`, `Electrical Subteam Lead`, `Programmer`.
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3:** Implement. `<div id="readme">` holds Crumb `readme.md`, h1, role, bio, contact links (email shown as the full address), and the featured `<ul>` (each item: a link with `data-preview` to `/projects/{id}`, a `StatusChip`, and the highlight in `--muted`). Then one `ProjectPreview` per featured project. Experience (`formatRange`, role in 600, org `--muted`, one-line summary) and Skills (two-column `dl`) go in the `after` slot as `.two` from `base.css`. Use `previewable` on `WorkspaceLayout`.
- [ ] **Step 4:** → PASS.
- [ ] **Step 5:** Commit `feat: home readme pane with project preview`.

---

### Task 7: Projects index with tag filter

**Files:** Create `src/components/ProjectRow.astro`, `src/components/TagFilter.astro`, `src/scripts/project-filter.ts`, `src/pages/projects/index.astro`. Test: `tests/e2e/projects-index.spec.ts`.

**Interfaces:**
- `ProjectRow` props `{ project }` renders `<li data-tags="{space-separated tag slugs}">` styled as `.proj > li` in `base.css`: an h3 link + `StatusChip`, `<p><b>{highlight}.</b> {summary}</p>`, `Keywords`, and a side column with the date and Repository/Live site links (only when present).
- `TagFilter` props `{ tags: TagInfo[]; total: number }` renders `<div role="group" aria-label="Filter by tag" hidden data-filter>` containing `<button aria-pressed data-slug>` buttons `All ({total})` and `{tag} ({count})`, plus `<p aria-live="polite" class="mono">` reading `{n} projects` or `1 project`.
- `project-filter.ts`: un-hides the group, applies `parseTagParam(location.search, slugs)`, toggles `hidden` on rows via `matchesTag`, updates `aria-pressed` and the live text, and calls `history.replaceState` with `?tag=slug` (removed for All). The active button gets a 2px `--accent` underline.

- [ ] **Step 1: Failing e2e:**
  - `/projects` has `h1` `Projects`, 6 rows, first row `RTLMake`, and the tab `projects/` has `aria-current="page"`.
  - Clicking `/^Verilog/` leaves 5 rows, that button is `aria-pressed="true"`, the URL contains `?tag=verilog`, and the live region reads `5 projects`.
  - `/projects?tag=risc-v` shows 1 row; `/projects?tag=does-not-exist` shows 6 rows, `All` is pressed, and there are no page errors.
  - With JS disabled: 6 rows and the filter group is hidden.
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3:** Implement. Crumb `projects/`; intro line: `Hardware designs and the tools I build around them.`
- [ ] **Step 4:** → PASS.
- [ ] **Step 5:** Commit `feat: projects index with tag filter`.

---

### Task 8: Project case-study page

**Files:** Create `src/pages/projects/[slug].astro`. Test: `tests/e2e/project-detail.spec.ts`.

**Interfaces:** `getStaticPaths()` → `{ params: { slug: entry.id }, props: { entry } }` for each of `getProjects()`. The page renders in `WorkspaceLayout` with `currentSlug={entry.id}`.

- [ ] **Step 1: Failing e2e:**
  - `/projects/riscv-pipelined-core`: `h1` `5-Stage Pipelined RISC-V Core`; the meta line shows `runs on FPGA`, `2026.07`, and `Solo`; link `Repository` → `https://github.com/rutamt/basic-riscv-processor`; h2s include Problem, Architecture, Solution, Results; the tree link `riscv_core.sv` has `aria-current="page"`; link `All projects` → `/projects`.
  - `/projects/rtlmake`: link `Live site` → `https://rtlmake.com`; no `Repository` link; zero `img` elements in the pane.
  - If a `pre.astro-code` exists on any project page, its computed color differs between light and dark themes (otherwise `test.skip`).
  - `<title>` is `5-Stage Pipelined RISC-V Core, Rutam Tasgaonkar`.
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3:** Implement. Layout per §4.3: Crumb `projects / {file}`; h1; meta row (StatusChip, date, role); links (external: `rel="noopener"`); Keywords; optional `<img width height loading="eager" alt={coverAlt}>`; then `<Content/>` in `.prose` (max `--measure`; h2 600 with 2.5rem top margin; lists, inline code `--surface` background; tables bordered with `--line`).
- [ ] **Step 4:** → PASS.
- [ ] **Step 5:** Commit `feat: project case-study page`.

---

### Task 9: About, resume, 404, SEO, headers

**Files:** Create `src/pages/about.astro`, `src/pages/404.astro`, `public/resume/Rutam_Tasgaonkar_Resume.pdf`, `public/favicon.svg`, `public/robots.txt`, `public/_headers`. Test: `tests/e2e/about.spec.ts`.

- [ ] **Step 0: Precondition.** If `docs/source/resume-general.pdf` does not exist, **STOP** and ask Rutam for it. Never copy `docs/source/resume-source.pdf`.
- [ ] **Step 1: Failing e2e:**
  - `/about`: `h1` `About`; the `about.md` tab is current; link `Download resume (PDF)` → `/resume/Rutam_Tasgaonkar_Resume.pdf`; requesting it returns 200 with a `content-type` containing `pdf`; `Purdue University` is visible; the body has no `GPA`, `3.76`, or `2029`.
  - `/does-not-exist`: text `File not found`, with links to `/` and `/projects`.
  - `/sitemap-index.xml` returns 200.
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3: Implement.**
  - About pane: Crumb `about.md`, h1, `profile.about` paragraphs, the education block (school + degree + coursework), contact links, and a `.btn` with `download`.
  - 404: Crumb `404`; h1 `File not found`; the sentence `Nothing lives at this path.`; links `top.sv` (/) and `projects/`.
  - `favicon.svg`: a rounded 32×32 square in `#8795ff` holding a `#12162a` rising-edge glyph.
  - `robots.txt`: allow all, plus a `Sitemap:` line built from `site`.
  - `_headers`: `/*` with `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `X-Frame-Options: DENY`; and `/_astro/*` with `Cache-Control: public, max-age=31536000, immutable`.
- [ ] **Step 4:** → PASS.
- [ ] **Step 5:** Commit `feat: about, resume, 404, seo`.

---

### Task 10: Accessibility, responsiveness, design audit

**Files:** Create `tests/e2e/a11y.spec.ts`; modify whatever the audit flags.

- [ ] **Step 1: e2e.** For `/`, `/#riscv-pipelined-core`, `/projects`, `/projects/riscv-pipelined-core`, `/projects/rtlmake`, `/about`, and `/does-not-exist`, in both themes, run `AxeBuilder` with tags `wcag2a, wcag2aa, wcag21aa, wcag22aa` and require zero `serious`/`critical` violations. At 320×800, `scrollWidth ≤ 320`. Each page has exactly one visible `h1`. With `reducedMotion:'reduce'` on `/`, tree links have computed `animation-name: none`.
- [ ] **Step 2:** Run and fix failures.
- [ ] **Step 3: Visual review.** Screenshot every page at 375 and 1280, in both themes, to the scratchpad. Compare against `design/explorations/v3/d3-workspace.html` and §3.7. Fix what differs.
- [ ] **Step 4: Impeccable.** Run the **impeccable** skill with `audit`, then `polish` on `src/`. Apply only the fixes that keep §3 intact; the spec wins over the skill.
- [ ] **Step 5:** `npm test` all green. Run Lighthouse on `/` and `/projects/riscv-pipelined-core` against preview (`npx lighthouse <url> --preset=desktop --only-categories=performance,accessibility,best-practices,seo --quiet --chrome-flags=--headless`). Every category must be ≥ 95.
- [ ] **Step 6:** Commit `fix: accessibility, responsive, polish`.

---

### Task 11: README, CI, guide verification

**Files:** Create `README.md` and `.github/workflows/ci.yml`; modify `AGENTS.md` only where it disagrees with the code.

- [ ] **Step 1: README.md** with these sections:
  - **Develop:** `npm install`, `npm run dev`, `npm test`.
  - **Add a project:** the five steps from `AGENTS.md` §"Add a new project", copied verbatim.
  - **Deploy to Cloudflare Pages:** Workers & Pages → Create → Pages → Connect to Git; preset Astro; build command `npm run build`; output `dist`; root `/`; env `NODE_VERSION=22` and `SITE_URL=https://<domain>`; production branch `main`. Note that no adapter or `wrangler.toml` is needed and that `_headers` is applied automatically.
  - **Update the resume:** replace `public/resume/Rutam_Tasgaonkar_Resume.pdf` and keep the name.
  - **Structure:** a short tree.
- [ ] **Step 2: CI.** On `pull_request` and `push` to `main`: `actions/checkout@v4`, `actions/setup-node@v4` (`node-version-file: .node-version`, `cache: npm`), `npm ci`, `npx playwright install --with-deps chromium`, `npm test`.
- [ ] **Step 3: Verify AGENTS.md.** For every path, prop, and command it names, confirm it exists, and fix `AGENTS.md` where the code differs (the code wins). Do a dry run: copy `_template.mdx` to `content/projects/zz-test.mdx`, fill in the required fields, run `npm run build`, confirm `/projects/zz-test` exists in `dist`, then delete the file.
- [ ] **Step 4:** Fresh-clone check: `git clone . <scratchpad>/verify && cd <scratchpad>/verify && npm ci && npm test`. The resume PDF must be committed in `public/` for this to pass.
- [ ] **Step 5:** Commit `docs: readme, ci, verified agent guide`. Report to Rutam that the branch is ready, list the `grep -rn "TODO(rutam)" content src` results, and point to Phase 3 of `docs/ROADMAP.md`. **Do not push.**
