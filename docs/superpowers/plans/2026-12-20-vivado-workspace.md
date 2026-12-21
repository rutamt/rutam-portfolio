# Vivado-style workspace Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the home page and case-study pages into the calm, Vivado-flavored workspace Rutam approved: a hero with a facts table and a "Design runs" table on home, and case studies with a run summary, numbered sections, an outline, framed code and a next-project link.

**Architecture:** The existing workspace frame (`WorkspaceLayout`: file tree + pane) gains a tab bar at the top of the pane and an optional status bar at its bottom. Home and case-study pages get new components that take plain data (`Fact[]`, project entries). Case-study text for the run summary comes from a new optional frontmatter field, and code-block headers come from a Shiki transformer that reads the code fence's `title` and `source` meta.

**Tech Stack:** Astro 5 (static), MDX, Shiki (via Astro markdown config), plain CSS variables, Vitest, Playwright + axe.

**Spec:** this plan carries the decisions. The approved visual references are local-only (git-ignored) mockups on Rutam's machine:
- home: `design/mockups/b2-vivado-calm.html`
- case study: `design/mockups/b2-case-study.html`

Open them in a browser before starting. Where the mockups and this plan disagree, **the plan wins** (the mockups break some house rules, such as ALL-CAPS labels and hardcoded hex values). Also read `AGENTS.md` (house rules) and `docs/superpowers/specs/2026-12-19-portfolio-design.md`.

## Global Constraints

- Branch: create `feat/vivado-workspace` from `content/project-visuals` (HEAD `3f9f271`, the SEO commit). Do not push or open a PR. Rutam does that.
- Never invent facts. Every visible string comes from `src/data/profile.ts`, project frontmatter, or this plan's exact copy.
- No ALL-CAPS anywhere. Labels the mockups wrote in caps are lowercase here: `sources`, `project summary`, `run summary`, `outline`, and table headers `project`, `status`, `proof`, `tools`.
- Colors only through tokens in `src/styles/tokens.css`. Add no new hex values, and no gradients or box-shadows other than the existing `inset 2px 0 0 var(--accent)` active-row marker.
- Monospace only for tabs, tree, dates, tags, status, code, table labels (the left column of fact tables, table headers) and the status bar.
- Sentence case for headings. Don't put `→` on links.
- Links that leave the site get `target="_blank" rel="noopener"`. The existing e2e test checks every page.
- One `h1` per page; WCAG AA in both themes (the axe suite runs every page in dark and light); `prefers-reduced-motion` respected.
- Home must still fit 320px wide with no horizontal scroll (`tests/e2e/a11y.spec.ts`).
- Home keeps its current `<title>`, meta description and JSON-LD (from the SEO commit). Don't touch `BaseLayout.astro` `<head>`.
- Resume is not a hero call to action. Home's one button is **"See all projects"** → `/projects`. The resume stays reachable from the header nav and `resume.pdf` in the tree.
- Experience and Skills stay **below** the workspace window (they already are, in the `after` slot). Don't move them into the window.
- `npm test` must pass at the end of every task.

## Review Focus

1. **A project without `runSummary`** (only `_template.mdx` today, but new projects will copy it): the case study must render with no empty table, caption or gap. Task 4 pins it by making the table conditional, and the e2e test checks that `rtlmake` (which has rows) shows the table. The reviewer should also temporarily delete one project's `runSummary` and load its page.
2. **Phones (320–375px):** the Design runs table must not scroll sideways; rows stack. The a11y 320px test covers `/`. Task 3 adds a 375px check that every row's proof text is visible.
3. **The last project in tree order:** its "next" link wraps to the first project, never to itself and never blank. This is a unit test in Task 1.
4. **Code fences without `title` meta:** these are possible in future projects. They must render exactly as today (plain `pre`, no empty header). This is a unit test in Task 5.
5. **Light theme for new chrome** (tab bar, status bar, table headers): it must pass AA. axe covers this, but tokens must be used rather than copied mockup values.

---

### Task 1: Data: `Fact`, `runSummary`, `nextProject`, `profile.facts`

**Files:**
- Modify: `src/lib/projects.ts`, `src/content.config.ts`, `src/data/profile.ts`, all 7 `content/projects/*.mdx` (not `_template.mdx` frontmatter values, see step 6), `content/projects/_template.mdx`, `AGENTS.md`
- Test: `tests/unit/projects.test.ts`, `tests/unit/content-files.test.ts`

**Interfaces:**
- Produces:
  - `export interface Fact { label: string; value: string }` in `src/lib/projects.ts`
  - `ProjectData.runSummary?: Fact[]`
  - `export function nextProject<T extends ProjectLike>(items: T[], id: string): T | null` in `src/lib/projects.ts`: the item after `id` in `treeOrder(items)`, wrapping from last to first. It returns `null` when `id` isn't found or `items.length < 2`.
  - `profile.facts: Fact[]` in `src/data/profile.ts`

- [ ] **Step 1: Branch**

```bash
git switch -c feat/vivado-workspace
```

- [ ] **Step 2: Write the failing unit tests** in `tests/unit/projects.test.ts` (reuse the file's existing `project()` helper):

```ts
describe('nextProject', () => {
  const items = [
    project('a', { featured: true, date: new Date('2026-05-01') }),
    project('b', { date: new Date('2026-09-01') }),
    project('c', { date: new Date('2026-01-01') }),
  ];
  // treeOrder: a (featured), b, c
  test('returns the next file in tree order', () => {
    expect(nextProject(items, 'a')?.id).toBe('b');
    expect(nextProject(items, 'b')?.id).toBe('c');
  });
  test('wraps from the last to the first', () => {
    expect(nextProject(items, 'c')?.id).toBe('a');
  });
  test('is null for an unknown id or a single project', () => {
    expect(nextProject(items, 'zzz')).toBeNull();
    expect(nextProject([project('only')], 'only')).toBeNull();
  });
});
```

Add to `tests/unit/content-files.test.ts`:

```ts
test.each(projects)('$slug has a short run summary', ({ data }) => {
  expect(Array.isArray(data.runSummary)).toBe(true);
  expect(data.runSummary.length).toBeGreaterThanOrEqual(1);
  expect(data.runSummary.length).toBeLessThanOrEqual(4);
  for (const row of data.runSummary) {
    expect(row.label.length).toBeLessThanOrEqual(16);
    expect(row.value.length).toBeLessThanOrEqual(90);
  }
});
```

- [ ] **Step 3: Run them and confirm they fail.** Run `npx vitest run tests/unit`. Expected: FAIL (`nextProject` is not exported; `runSummary` is undefined).

- [ ] **Step 4: Implement**
- `src/lib/projects.ts`: add `Fact`, add `runSummary?: Fact[]` to `ProjectData`, and add `nextProject` (use `treeOrder`).
- `src/content.config.ts`: add `runSummary: z.array(z.object({ label: z.string().max(16), value: z.string().max(90) })).max(4).optional()`.
- `src/data/profile.ts`: import `type Fact` from `../lib/projects` and add this to `profile`, after `bio`:

```ts
  /** the "project summary" table in the home hero */
  facts: [
    { label: 'focus', value: 'RTL design, FPGA, EDA tools' },
    { label: 'school', value: 'Purdue, B.S. Computer Engineering' },
    { label: 'languages', value: 'Verilog, SystemVerilog, Python, Tcl, C' },
    { label: 'board', value: 'Basys 3 / Artix-7' },
  ] satisfies Fact[],
```

- [ ] **Step 5: Add `runSummary` to each project's frontmatter** (after `role:`). Use this copy exactly. Every row restates a fact already in that file's body:

```yaml
# riscv-pipelined-core.mdx
runSummary:
  - { label: result, value: Runs on a Basys 3 (Artix-7) }
  - { label: verification, value: Directed RISC-V assembly in self-checking, cycle-accurate testbenches }
  - { label: toolchain, value: Verilog, Vivado, Tcl (scripted synthesis and implementation) }
# rtlmake.mdx
runSummary:
  - { label: result, value: "1,000+ visitors" }
  - { label: features, value: Four diagram types, cycle-by-cycle simulation, SystemVerilog export }
  - { label: toolchain, value: TypeScript, React, GitHub Actions }
# simon-game.mdx
runSummary:
  - { label: result, value: Playable on a Basys 3 }
  - { label: my part, value: Game FSM, top-level integration, testbenches, Vivado build and bring-up }
  - { label: verification, value: Top-level testbench plays five rounds through the board pins }
  - { label: toolchain, value: SystemVerilog, Icarus Verilog, GTKWave, Vivado }
# uart-controller.mdx
runSummary:
  - { label: result, value: Test byte 0xAC comes through the loopback intact }
  - { label: verification, value: Self-checking loopback testbench }
  - { label: toolchain, value: Verilog, Icarus Verilog, EPWave }
# alu-8bit.mdx
runSummary:
  - { label: verification, value: One test case for each of the 16 operations, plus an unknown select code }
  - { label: toolchain, value: Verilog, Icarus Verilog on EDA Playground }
# fpga-calculator.mdx
runSummary:
  - { label: result, value: Runs on a Basys 3 with a flicker-free 4-digit display }
  - { label: toolchain, value: Verilog, Vivado, Tcl (reproducible scripted build) }
# binary-to-bcd.mdx
runSummary:
  - { label: verification, value: Simulated with inputs 1, 3, 10 and 255 }
  - { label: toolchain, value: Verilog }
```

Values that contain `, ` inside a flow mapping must be quoted. Quote every `value` (`value: "…"`) to be safe; the YAML block above is shorthand.

- [ ] **Step 6: Document the field.**
- In `_template.mdx`, add a commented example after `role:`:
  `# runSummary:                      # optional; up to 4 rows shown under the title`
  `#   - { label: result, value: "Runs on a Basys 3" }`
- In the `AGENTS.md` frontmatter table, add the row `| \`runSummary\` | no | up to 4 \`{ label, value }\` rows (label ≤ 16, value ≤ 90 chars) shown as the case study's "run summary"; restate facts from the body only |`.
- In the "Edit any part" table, add `| Home "project summary" facts | \`src/data/profile.ts\` → \`profile.facts\` |`.

- [ ] **Step 7: Run all tests and confirm they pass.** Run `npm test`. Expected: all pass (the build validates the new frontmatter).

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat: run summaries, profile facts and next-project order"
```

---

### Task 2: Workspace frame: tab bar, status bar, tree header and status dots

**Files:**
- Modify: `src/layouts/WorkspaceLayout.astro`, `src/components/FileTree.astro`, `src/styles/global.css`, every page using `WorkspaceLayout` (`src/pages/index.astro`, `about.astro`, `resume.astro`, `404.astro`, `projects/index.astro`, `projects/[slug].astro`)
- Test: `tests/e2e/workspace.spec.ts`

**Interfaces:**
- Produces: `WorkspaceLayout` props become `{ title: string; description: string; tab: string; statusItems?: string[]; jsonLd?: Record<string, unknown>[]; currentSlug?: string }`.
- Markup inside `.pane` (which keeps `id="main" tabindex="-1"`), in order:
  1. `<div class="tabs mono" aria-hidden="true"><span class="tab">{tab}</span></div>`
  2. `<div class="pane-body">` (the existing default slot)
  3. `{statusItems && <div class="statusbar mono" aria-hidden="true">{statusItems.map(i => <span>{i}</span>)}</div>}`. The last span is pushed right with `margin-left: auto`.
- `.pane` becomes `display: flex; flex-direction: column`. Its current padding moves to `.pane-body` (`flex: 1`).

- [ ] **Step 1: Write the failing e2e tests** in `tests/e2e/workspace.spec.ts`:

```ts
test('the pane has a file tab, and home has a status bar', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.pane .tabs .tab')).toHaveText('readme.md · project summary');
  await expect(page.locator('.pane .statusbar span')).toHaveText(['Part: Basys 3 (Artix-7)', '7 projects', 'West Lafayette, IN']);
  await page.goto('/projects/riscv-pipelined-core');
  await expect(page.locator('.pane .tabs .tab')).toHaveText('riscv_core.sv');
  await expect(page.locator('.pane .statusbar span')).toHaveText(['riscv_core.sv', 'runs on FPGA']);
  await page.goto('/about');
  await expect(page.locator('.pane .statusbar')).toHaveCount(0);
});

test('the tree is headed sources and marks each project with its status dot', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await expect(page.locator(`${tree} .tree-head`)).toHaveText('sources');
  await expect(page.locator(`${tree} a[data-slug="rtlmake"] .dot.live`)).toHaveCount(1);
  await expect(page.locator(`${tree} a[data-slug] .dot`)).toHaveCount(7);
});
```

- [ ] **Step 2: Run them and confirm they fail.** Run `npx playwright test tests/e2e/workspace.spec.ts` (after `npm run build` if the config serves `dist/`; check `playwright.config.ts`). Expected: FAIL.

- [ ] **Step 3: Implement**
- **`WorkspaceLayout.astro`:** add the props and markup above. Tab bar: `background: var(--surface)`, bottom border `var(--line)`, font size `0.78rem`. `.tab`: padding `0.5rem 1rem`, `background: var(--canvas)`, `box-shadow: inset 0 2px 0 var(--accent)`, right border `var(--line)`. Status bar: `background: var(--surface)`, top border, padding `0.25rem 1rem`, `gap: 1.25rem`, `color: var(--muted)`, font size `0.75rem`. Keep the window min-height rule as is.
- **Callers:**

  | Page | `tab` | `statusItems` |
  |---|---|---|
  | home | `'readme.md · project summary'` | `['Part: Basys 3 (Artix-7)', \`${all.length} projects\`, profile.location]` |
  | `[slug]` | `treeFileName(entry.id, data.fileName)` | `[treeFileName(entry.id, data.fileName), statusLabel(data)]` |
  | projects index | `'projects/'` | none |
  | about | `'about.md'` | none |
  | resume | `'resume.pdf'` | none |
  | 404 | the file part of that page's existing `Crumb` text | none |

- **`FileTree.astro`:**
  - Insert `<p class="tree-head">sources</p>` as the first child of `<details>`, after `<summary>`. Style it with font size `0.75rem`, weight 500, `color: var(--muted)`, padding `0.4rem 1rem 0.5rem`, and a bottom border. Hide it in the `max-width: 48rem` block, where the summary takes over.
  - In each project link, before the file name, add `<span class:list={['dot', data.status]} aria-hidden="true"></span>`. Make the link `display: flex; align-items: center; gap: 0.5rem` and change its left padding to `1.5rem`.
- **`global.css`:** next to the `.status.*::before` rules, add `.dot.live`, `.dot.hardware`, `.dot.simulation` and `.dot.wip` with the same four tokens (`--enable`, `--ok`, `--accent`, `--caution`).

- [ ] **Step 4: Run all tests and confirm they pass.** Run `npm test`. Expected: all pass. If the existing tests `lists projects as files` (link text) or `pages are labelled with their file path` (`.crumb:visible`) break, fix the markup, not the tests. Their assertions must still hold.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: file tab, status bar and status dots in the workspace frame"
```

---

### Task 3: Home hero and Design runs table

**Files:**
- Create: `src/components/FactTable.astro`, `src/components/DesignRuns.astro`
- Modify: `src/pages/index.astro`
- Test: `tests/e2e/home.spec.ts`

**Interfaces:**
- Consumes: `Fact`, `profile.facts` (Task 1); `tab`/`statusItems` (Task 2).
- Produces:
  - `FactTable.astro` props `{ caption: string; facts: Fact[] }` renders `<table class="facts"><caption class="mono">{caption}</caption><tbody>` with one `<tr><th scope="row" class="mono">{label}</th><td>{value}</td></tr>` per fact. Task 4 reuses it.
  - `DesignRuns.astro` props `{ projects: CollectionEntry<'projects'>[]; total: number }` renders `<section class="runs" aria-labelledby="runs-h">`.

**Layout (match `design/mockups/b2-vivado-calm.html`, with lowercase labels):**
- `#readme` keeps the crumb `about / readme.md`, then `.hero`: a grid `minmax(0,1fr) 22rem`, `gap: 3rem`, `align-items: end`.
  - **Left column:** the `h1` (keep `tabindex="-1"` and the existing size rules), `.role`, `.bio` (unchanged copy), `.cta` holding one `<a class="btn" href="/projects">See all projects</a>`, and `.contact` (the three existing links, unchanged).
  - **Right column:** `<FactTable caption="project summary" facts={profile.facts} />`.
  - Below `64rem` the grid becomes one column, with the table under the contact links.
- **`DesignRuns`:**
  - Heading: `<h2 id="runs-h">Design runs <small class="mono">featured projects</small></h2>`, then `<a href="/projects">All {total} projects</a>` pushed right in the same header row. Put the h2 and the link in a flex `div.runs-head` with a bottom border.
  - Table `thead`: `project · status · proof · tools`, mono, `background: var(--surface)`.
  - One row per featured project, in the existing `featured()` order:
    - `<td><a href={`/projects/${id}`}>{title}</a></td>`
    - `<td><StatusChip …/></td>`
    - `<td class="proof">{highlight}</td>`
    - `<td class="tools mono">{tags.slice(0, 3).join(', ')}</td>`
  - The title link's `::after` covers the row (`tr { position: relative }`, `a::after { content: ''; position: absolute; inset: 0 }`). On hover the row gets `background: var(--surface)` and `box-shadow: inset 2px 0 0 var(--accent)`, and the title turns `var(--accent)`. Copy the current `.feat` styles.
  - Below `64rem`, hide the tools column (`th` and `td`).
  - Below `40rem`, the table is visual-only: hide `thead` with a visually-hidden pattern, make each `tr` a `display: grid` with the title and status on one line and the proof on the next, and remove cell padding to match.
- Experience and Skills (`slot="after"`) are unchanged. Delete the old `.feat` list and its styles.

- [ ] **Step 1: Update the e2e tests** in `tests/e2e/home.spec.ts`. Replace the `.feat` selectors:

```ts
const rows = (page) => page.locator('#readme .runs tbody tr');

test('features three projects with proof', async ({ page }) => {
  await page.goto('/');
  await expect(rows(page).locator('td:first-child a')).toHaveText(['RTLMake', 'FPGA Simon Game', '5-Stage Pipelined RISC-V Core']);
  await expect(rows(page).locator('.proof')).toHaveText(['1,000+ visitors', '16-state FSM, runs on a Basys 3', '5-stage pipeline on a Basys 3']);
  await expect(page.locator('#readme .runs').getByRole('link', { name: 'All 7 projects' })).toHaveAttribute('href', '/projects');
});

test('the hero leads with projects, not the resume', async ({ page }) => {
  await page.goto('/');
  const cta = page.locator('#readme .cta a');
  await expect(cta).toHaveText(['See all projects']);
  await expect(cta).toHaveAttribute('href', '/projects');
  await expect(page.locator('#readme .facts caption')).toHaveText('project summary');
  await expect(page.locator('#readme .facts th')).toHaveText(['focus', 'school', 'languages', 'board']);
});

test('design runs stack on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  for (const proof of await rows(page).locator('.proof').all()) await expect(proof).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
```

- **Existing tests:** in `a project in the tree or the featured list opens its page`, change `#readme .feat` to `#readme .runs`. In `a featured row highlights and opens from anywhere on it`, use `rows(page).first()` and hover/click its `.proof` cell instead of `p`.
- **Keep unchanged:** `answers who, what and contact`, `the window fills the first screen` and the experience test.

- [ ] **Step 2: Run them and confirm they fail.** Run `npm run build && npx playwright test tests/e2e/home.spec.ts`. Expected: FAIL (no `.runs`).

- [ ] **Step 3: Implement** the two components and the new `index.astro` as specified.

- [ ] **Step 4: Run all tests and confirm they pass.** Run `npm test`. Expected: all pass, including axe in both themes and the 320px check. Then compare the live page to `design/mockups/b2-vivado-calm.html` at 1470×900 and at 375×800 (`npm run dev`). The window should fill the first screen, and Experience should start just below it.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: home hero with project summary and design runs table"
```

---

### Task 4: Case-study page: lede, run summary, numbered sections, outline, next link

**Files:**
- Modify: `src/pages/projects/[slug].astro`
- Test: `tests/e2e/project-detail.spec.ts`

**Interfaces:**
- Consumes: `FactTable` (Task 3), `nextProject` and `Fact` (Task 1), `tab`/`statusItems` (Task 2).
- `const { Content, headings } = await render(entry)`. The outline uses `headings.filter((h) => h.depth === 2)`, with links to `#${h.slug}`.

**Layout (match `design/mockups/b2-case-study.html`, with lowercase labels):**
- **Page grid:** the pane body content becomes a grid `minmax(0,1fr) 11rem`, `gap: 3rem`, `align-items: start`. The left column (`<article class="study">`) holds everything below. The right column is `<nav class="outline mono" aria-label="Outline">`, which contains `<p>outline</p>` and one link per h2. It is `position: sticky; top: 1.25rem`, has `border-left: 1px solid var(--line)`, and is hidden below `75rem`. It has no active-section highlighting (no JS).
- **Top of the left column, in order:**
  1. The `Crumb` (unchanged).
  2. The `h1` (unchanged).
  3. **New:** `<p class="lede">{data.summary}</p>` (font size `1.125rem`, `max-width: var(--measure)`).
  4. `.meta` and `.links` (unchanged).
  5. `Keywords` (unchanged).
  6. **New:** `{data.runSummary && <FactTable caption="run summary" facts={data.runSummary} />}`.
  7. `.prose` (unchanged).
  8. A `.next` row.
- **Numbered sections:** in `.prose`, h2s get a section counter: `.prose { counter-reset: sec }` and `.prose :global(h2)::before { counter-increment: sec; content: counter(sec, decimal-leading-zero) / ''; font: 500 0.75rem var(--font-mono); color: var(--muted); margin-right: 0.75rem }`. The `/ ''` keeps the number out of the accessible name. Also give each h2 a top border `var(--line)`, `padding-top: 1rem` and `margin-top: 2.75rem`. Don't put a top border on the first h2, so the "opens on Problem" test still sees `Problem` as `.prose > :first-child` text.
- **`.next` row:** replace `.back`. It is a flex row with `justify-content: space-between`, a top border, and `margin-top: 3.5rem`.
  - Left: the existing `<a href="/projects">All projects</a>`.
  - Right (only if `nextProject(all, entry.id)` returns a project): `<a href={`/projects/${next.id}`} class="next-link"><small class="mono">next</small> {next.data.title}</a>`, with `small` as a block above the title. `all` comes from `getProjects()`.

- [ ] **Step 1: Write the failing e2e tests** in `tests/e2e/project-detail.spec.ts`:

```ts
test('case study opens with its outcome: lede and run summary', async ({ page }) => {
  await page.goto('/projects/riscv-pipelined-core');
  const pane = page.locator('.pane');
  await expect(pane.locator('.lede')).toHaveText(/^Synthesizable RV32I subset core/);
  await expect(pane.locator('.facts caption')).toHaveText('run summary');
  await expect(pane.locator('.facts th')).toHaveText(['result', 'verification', 'toolchain']);
});

test('the outline links each section, and next leads on in tree order', async ({ page }) => {
  await page.setViewportSize({ width: 1470, height: 900 });
  await page.goto('/projects/riscv-pipelined-core');
  const outline = page.getByRole('navigation', { name: 'Outline' });
  await expect(outline.getByRole('link')).toHaveText(['Problem', 'Architecture', 'Solution', 'Results']);
  await expect(outline.getByRole('link', { name: 'Results' })).toHaveAttribute('href', '#results');
  await expect(page.locator('.next-link')).toHaveAttribute('href', '/projects/uart-controller');
  await page.goto('/projects/binary-to-bcd'); // last in tree order
  await expect(page.locator('.next-link')).toHaveAttribute('href', '/projects/rtlmake');
});

test('section headings are numbered without changing their names', async ({ page }) => {
  await page.goto('/projects/riscv-pipelined-core');
  await expect(page.getByRole('heading', { level: 2, name: 'Problem', exact: true })).toBeVisible();
  const marker = await page.locator('.prose h2').first().evaluate((h) => getComputedStyle(h, '::before').content);
  expect(marker).toContain('counter(sec');
});
```

- **Existing test:** in `case study shows meta, links and sections`, the `All projects` link assertion stays.
- **Check the next-link fixture first.** The expected next-link targets assume tree order `rtlmake, simon-game, riscv-pipelined-core, uart-controller, alu-8bit, fpga-calculator, binary-to-bcd` (from `workspace.spec.ts`). Confirm this before relying on it.
- **If the marker assertion fails:** `getComputedStyle(...).content` may come back as the resolved value instead. Relax it to `expect(marker).not.toBe('none')`.

- [ ] **Step 2: Run them and confirm they fail.** Run `npm run build && npx playwright test tests/e2e/project-detail.spec.ts`. Expected: FAIL.

- [ ] **Step 3: Implement** as specified.

- [ ] **Step 4: Run all tests and confirm they pass.** Run `npm test`. Expected: all pass, including `case studies open on Problem` and axe on all seven case studies in both themes. Then compare visually with `design/mockups/b2-case-study.html` at 1470×900.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: case study run summary, numbered sections, outline and next link"
```

---

### Task 5: Framed code blocks with filename, source link and line numbers

**Files:**
- Create: `src/lib/code-frame.ts`
- Modify: `astro.config.mjs`, `src/styles/global.css`, the 6 case studies with code (`alu-8bit`, `binary-to-bcd`, `fpga-calculator`, `riscv-pipelined-core`, `simon-game`, `uart-controller`), `content/projects/_template.mdx`, `AGENTS.md`
- Test: `tests/unit/code-frame.test.ts` (new), `tests/unit/content-files.test.ts`, `tests/e2e/project-detail.spec.ts`

**Interfaces:**
- Produces, in `src/lib/code-frame.ts`:
  - `export function parseCodeMeta(meta: string): { title?: string; source?: string }`: it reads `key="value"` pairs and ignores everything else.
  - `export const codeFrame: ShikiTransformer` (`import type { ShikiTransformer } from 'shiki'`). Its `root(root)` hook reads `parseCodeMeta(this.options.meta?.__raw ?? '')`. If there's no `title`, it leaves the tree unchanged. Otherwise it replaces the root's children with one `div.code-frame` containing:
    - a `div.code-head` with `<span>{title}</span>`;
    - if `source` is set, `<a href={source} target="_blank" rel="noopener">Source</a>`;
    - the original `pre`.

    Build the hast nodes by hand (`{ type: 'element', tagName, properties, children }`). Don't add a dependency.
- **Markdown syntax:** a fence opens with ```` ```verilog title="forwarding_unit.v" source="https://github.com/…" ````.

- [ ] **Step 1: Write the failing tests.** Create `tests/unit/code-frame.test.ts`:

```ts
import { expect, test } from 'vitest';
import { parseCodeMeta } from '../../src/lib/code-frame';

test('reads title and source from fence meta', () => {
  expect(parseCodeMeta('title="alu.v" source="https://github.com/rutamt/x/blob/main/alu.v"'))
    .toEqual({ title: 'alu.v', source: 'https://github.com/rutamt/x/blob/main/alu.v' });
});
test('empty or unrelated meta gives nothing, so the block renders plain', () => {
  expect(parseCodeMeta('')).toEqual({});
  expect(parseCodeMeta('{1,3} showLineNumbers')).toEqual({});
});
```

Add to `tests/unit/content-files.test.ts`:

```ts
test.each(projects)('$slug code blocks name their file and source', ({ body }) => {
  const fences = body.match(/^```\S+.*$/gm) ?? [];
  for (const fence of fences) expect(fence).toMatch(/^```\w+ title="[^"]+" source="https:\/\/[^"]+"$/);
  expect(body).not.toMatch(/^Source: \[/m);
});
```

The fence regex matches only opening fences (a language follows the backticks), not closing ones.

Add to `tests/e2e/project-detail.spec.ts`:

```ts
test('code blocks show their file, a source link and line numbers', async ({ page }) => {
  await page.goto('/projects/riscv-pipelined-core');
  const frame = page.locator('.code-frame').first();
  await expect(frame.locator('.code-head span')).toHaveText('forwarding_unit.v');
  await expect(frame.getByRole('link', { name: 'Source' }))
    .toHaveAttribute('href', 'https://github.com/rutamt/basic-riscv-processor/blob/main/rtl/forwarding_unit.v');
  const n = await frame.locator('.line').first().evaluate((l) => getComputedStyle(l, '::before').content);
  expect(n).not.toBe('none');
});
```

- [ ] **Step 2: Run them and confirm they fail.** Run `npx vitest run tests/unit`. Expected: FAIL (module missing; fences lack meta).

- [ ] **Step 3: Implement**
- Write `src/lib/code-frame.ts`.
- In `astro.config.mjs`, `import { codeFrame } from './src/lib/code-frame.ts'` and append `codeFrame` to `shikiConfig.transformers`. Keep the existing comment-color transformer first and unchanged. If Astro can't load a `.ts` import from the config, rename the file to `src/lib/code-frame.mjs` with JSDoc types and update the test import.
- **Convert each case study's code block.** Move each `Source: [file](url)` line into its fence as `title="file" source="url"`, then delete the `Source:` line and the blank line before it. The six pairs are:

  | Project | file | url |
  |---|---|---|
  | `alu-8bit` | `ALU.v` | `https://github.com/rutamt/ALU8Bit/blob/main/ALU.v` |
  | `binary-to-bcd` | `bin_to_bcd.v` | `https://github.com/rutamt/binary-to-bcd/blob/main/bin_to_bcd.v` |
  | `fpga-calculator` | `calc_top.v` | `https://github.com/rutamt/fpga_calculator/blob/main/calculator.srcs/sources_1/new/calc_top.v` |
  | `riscv-pipelined-core` | `forwarding_unit.v` | `https://github.com/rutamt/basic-riscv-processor/blob/main/rtl/forwarding_unit.v` |
  | `simon-game` | `simon_fsm.sv` | `https://github.com/Angelicpancake/socket-simongame/blob/main/rtl/simon_fsm.sv` |
  | `uart-controller` | `baud_gen.v` | `https://github.com/rutamt/UART_verilog/blob/main/baud_gen.v` |

- **`global.css`, in the code-block section:**
  - `.code-frame`: `border: 1px solid var(--line)`, `border-radius: 4px`, `overflow: hidden`, `margin-top: 0.9rem`.
  - `.code-head`: flex, `background: var(--surface)`, bottom border, padding `0.4rem 0.75rem`, `font: 0.75rem var(--font-mono)`, `color: var(--muted)`; its link `margin-left: auto`.
  - `.code-frame .astro-code`: `border: 0`, `border-radius: 0`, `margin: 0`, `background: var(--canvas)`.
  - Line numbers for all code blocks:
    - `.astro-code code { counter-reset: line }`
    - `.astro-code .line::before { counter-increment: line; content: counter(line); display: inline-block; width: 2rem; margin-right: 1rem; text-align: right; color: var(--muted) }`

  Check that `--muted` on `--canvas` passes AA in both themes. axe will flag it if not.
- **Copy updates.**
  - In `_template.mdx`'s Solution guidance, say: "Open code fences with the language, `title="file.v"` and `source="https://…"`; keep snippets to 25 lines."
  - In `AGENTS.md` "Add a new project" step 3, replace "with a source link" with: open the fence as ```` ```verilog title="file.v" source="https://github.com/…" ````, which adds the file name and Source link above the code.
  - In AGENTS' "Code-block colors" row, add "; filename header and line numbers: `src/lib/code-frame.ts` + `global.css`".

- [ ] **Step 4: Run all tests and confirm they pass.** Run `npm test`. Expected: all pass. That includes `code colors follow the theme` (the selector `pre.astro-code span span` still matches), `links that leave the site open a new tab` (the Source links have `target="_blank"`) and axe. If a change to the Shiki config doesn't show up, delete `node_modules/.astro` and rebuild (per AGENTS).

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: code blocks show file name, source link and line numbers"
```

---

### Task 6: Final check

- [ ] **Step 1:** Run `npm test`. Expected: every unit and e2e test passes, including axe in both themes and the 320px checks.
- [ ] **Step 2:** Run `npm run dev` and look at `/`, `/projects/riscv-pipelined-core`, `/projects/rtlmake`, `/projects`, `/about`, `/resume` and a 404 at 1470×900, 1280×800 and 375×800, in both themes.
  - Home and the case study should match the mockups except for the lowercase labels.
  - Other pages should look as before, plus the tab bar.
  - The tree should show status dots everywhere.
- [ ] **Step 3:** Run `git status`. Expected: clean, on `feat/vivado-workspace` with five feature commits on top of `3f9f271`. Report the results to Rutam. Don't push.
