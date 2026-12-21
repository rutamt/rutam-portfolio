# Recruiter review fixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply the agreed fixes from the 2026-12-20 recruiter-persona review: proof-bearing copy, a leadership fact above the fold, real project dates, `.v`/`.sv` file names, a shorter tag filter, distinct status dots, and a tidier tab bar.

**Architecture:** Mostly data edits (`content/projects/*.mdx`, `src/data/profile.ts`) plus small changes to pure helpers in `src/lib/projects.ts`, two components, `global.css`, and the inline tab script in `WorkspaceLayout.astro`. Every behavior change is pinned by a unit test (`tests/unit/`) or a Playwright test (`tests/e2e/`).

**Tech Stack:** Astro (static), MDX, TypeScript, plain CSS variables, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-19-portfolio-design.md` (design rules) and `AGENTS.md` (hard rules). This plan's source is the review in the conversation of 2026-12-20; every decision from it is written out below.

## Global Constraints

- Never invent facts. Every new sentence below restates something already in the repo, in `public/resume/Rutam_Tasgaonkar_Resume.pdf`, or found on GitHub. Do not add any other claims.
- Never publish a phone number, GPA, graduation year, or an "open to work" line.
- `highlight` ≤ 40 chars, `summary` ≤ 200 chars (the build enforces both).
- Colors only in `src/styles/tokens.css`. Do not add new hex values. This plan only reuses existing tokens.
- Status words are never colored; only their dot is (`tests/e2e/workspace.spec.ts` "status words are never colored" must keep passing).
- Sentence case, no `→`, no gradients/shadows/card grids, and monospace only for tabs, tree, dates, tags, status, and code.
- WCAG AA: a status dot is a non-text graphic, so it needs ≥ 3:1 against `--canvas` and `--surface` in both themes.
- Run `npm test` at the end of every task. A task is not done until it is green.
- Work on a new branch `feat/recruiter-review-fixes` created from the current `HEAD` of `feat/vivado-workspace`. Commit once per task. Do not push.

## Review Focus

1. **Laptop first screen (1470×800):** the new `leads` fact row must not push the design-runs table or the status bar below 800px. It is pinned by the existing test "the home window is not cut off on a laptop screen". Task 2 has a fallback value if it does.
2. **Landing straight on a project page** (a recruiter clicks a project link from the resume): the tab bar must still offer `readme.md` as the way home. Pinned in Task 6.
3. **Old `?tag=` links** for tags that leave the filter (e.g. `?tag=tcl`) must fall back to "All" and show every project, not an empty list. Pinned in Task 4.
4. **Phone width (375px) with many tabs open:** the current tab must be visible without sideways swiping. Pinned in Task 6.
5. **Light theme:** the new live-dot color must hold ≥ 3:1 against `--canvas` and `--surface`. Pinned in Task 5.

---

### Task 1: Proof copy, experience summary, real dates, Verification tags

**Files:**
- Modify: `content/projects/simon-game.mdx`, `content/projects/riscv-pipelined-core.mdx`, `content/projects/rtlmake.mdx`, `content/projects/uart-controller.mdx`, `content/projects/alu-8bit.mdx`, `content/projects/fpga-calculator.mdx`, `content/projects/binary-to-bcd.mdx`
- Modify: `src/data/profile.ts` (`experience[0].summary`)
- Modify: `docs/superpowers/specs/2026-12-19-portfolio-design.md` (the project table rows for the six projects above: date, highlight, tags)
- Test: `tests/e2e/home.spec.ts`, `tests/e2e/workspace.spec.ts`, `tests/e2e/project-detail.spec.ts`

**Interfaces:**
- Consumes: nothing new.
- Produces: the tree order every later task's tests assume (featured first, then newest first; the featured three sort by date, so RISC-V now comes before Simon):
  `rtlmake, riscv-pipelined-core, simon-game, uart-controller, binary-to-bcd, fpga-calculator, alu-8bit`.
  The home "design runs" table uses the same order: RTLMake, 5-Stage Pipelined RISC-V Core, FPGA Simon Game.

- [ ] **Step 1: Update the tests to the new copy and order**

`tests/e2e/home.spec.ts`, test "features three projects with proof":
```ts
await expect(rows(page).locator('td:first-child a')).toHaveText(['RTLMake', '5-Stage Pipelined RISC-V Core', 'FPGA Simon Game']);
await expect(rows(page).locator('.proof')).toHaveText(['1,000+ visitors since Oct 2026', 'Self-checking assembly tests', '16-state FSM, 5-round pin-level test']);
```
Add to the same file:
```ts
test('experience names what was built, not what was planned', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.exp').first()).toContainText('16-state Moore FSM');
  await expect(page.locator('.exp').first()).not.toContainText('Architected');
});
```
(Check the selector against `src/components/ExperienceList.astro`. If the entries aren't `.exp`, use the selector that wraps one entry. `a11y.spec.ts` already uses `.exp .date`.)

`tests/e2e/workspace.spec.ts`, test "lists projects as files, in tree order": delete the comment "three share a date…" and expect:
```ts
'rtlmake.tsx', 'riscv_core.sv', 'simon_game.sv', 'uart.sv', 'binary_to_bcd.sv', 'fpga_calculator.sv', 'alu_8bit.sv',
```

`tests/e2e/project-detail.spec.ts`, test "the outline links each section, and next leads on in tree order":
```ts
await expect(page.locator('.next-link')).toHaveAttribute('href', '/projects/simon-game');
await page.goto('/projects/alu-8bit');
await expect(page.locator('.next-link')).toHaveAttribute('href', '/projects/rtlmake');
```
In the same file, line 7 expects `'2026.07'` on the RISC-V page: change it to `'2026.08'`.

Add to `tests/e2e/projects-index.spec.ts`:
```ts
test('a row never repeats its highlight in its summary', async ({ page }) => {
  await page.goto('/projects');
  for (const row of await page.locator('.proj > li').all()) {
    const highlight = (await row.locator('p b').innerText()).replace(/\.$/, '');
    const summary = (await row.locator('p').innerText()).slice(highlight.length + 1);
    expect(summary).not.toContain(highlight);
  }
});
```

- [ ] **Step 2: Run them and see them fail**

Run: `npx playwright test tests/e2e/home.spec.ts tests/e2e/workspace.spec.ts tests/e2e/project-detail.spec.ts tests/e2e/projects-index.spec.ts`
Expected: FAIL on the proof text, experience text, tree order, next link, and the repeated highlights of RTLMake ("1,000+ visitors") and UART ("16x oversampled receiver").

- [ ] **Step 3: Edit the content**

Exact values:

| File | Field | New value |
|---|---|---|
| `simon-game.mdx` | `highlight` | `16-state FSM, 5-round pin-level test` |
| `simon-game.mdx` | `tags` | `[SystemVerilog, FPGA, Vivado, Verification]` |
| `riscv-pipelined-core.mdx` | `highlight` | `Self-checking assembly tests` |
| `riscv-pipelined-core.mdx` | `tags` | `[Verilog, RISC-V, FPGA, Tcl, Vivado, Verification]` |
| `rtlmake.mdx` | `highlight` | `1,000+ visitors since Oct 2026` |
| `rtlmake.mdx` | `runSummary` row `result` | `1,000+ visitors since October 2026` |
| `rtlmake.mdx` | Results bullet "More than 1,000 visitors." | `More than 1,000 visitors since October 2026.` |
| `rtlmake.mdx` | `summary` | `Free browser RTL diagram designer with four diagram types, cycle-by-cycle simulation and SystemVerilog export.` |
| `uart-controller.mdx` | `summary` | `8-bit UART transceiver with FSM framing and a parameterized baud generator, verified by loopback in simulation.` |
| `riscv-pipelined-core.mdx` | `date` | `2026-08-13` |
| `uart-controller.mdx` | `date` | `2026-07-17` |
| `alu-8bit.mdx` | `date` | `2026-05-30` |
| `fpga-calculator.mdx` | `date` | `2026-07-11` |
| `binary-to-bcd.mdx` | `date` | `2026-07-12` |

All five dates are the first-commit dates of the project repos on GitHub (checked 2026-12-20): `rutamt/ALU8Bit`, `rutamt/fpga_calculator`, `rutamt/binary-to-bcd`, `rutamt/UART_verilog` and `rutamt/basic-riscv-processor`. Rutam confirmed GitHub is the more accurate source. Leave `simon-game` (2026-08-01) and `rtlmake` (2026-09-01) as they are.

Also `grep -n -i "visitors" content/projects/rtlmake.mdx` and make any other "1,000+ visitors" statement in the RTLMake page say "since October 2026" too. Do not change the numbers.

`src/data/profile.ts`, `experience[0].summary` (SoC Extension Technologies), taken from the published resume:
```
Designed the 16-state Moore FSM game controller in SystemVerilog for a 4-person FPGA Simon game; wrote the top level integrating 5 teammate modules, 3 self-checking testbenches, and brought it up on a Basys 3.
```

Then update the matching rows of the project table in the spec (dates, highlights, tags) so the spec and content agree. The spec table has no summary column, so the summary changes don't go there.

- [ ] **Step 4: Run the tests and see them pass**

Run: `npm test`
Expected: all green.

- [ ] **Step 5: Commit**

```bash
git add content/projects src/data/profile.ts tests/e2e docs/superpowers/specs/2026-12-19-portfolio-design.md
git commit -m "content: proof-bearing highlights, real dates, current experience summary"
```

---

### Task 2: Leadership fact in the home summary table

**Files:**
- Modify: `src/data/profile.ts` (`profile.facts`)
- Test: `tests/e2e/home.spec.ts`

**Interfaces:**
- Consumes: `Fact` from `src/lib/projects.ts` (unchanged).
- Produces: nothing.

The `board` row repeats the status bar ("Part: Basys 3 (Artix-7)"), so replace it, keeping the table at four rows.

- [ ] **Step 1: Update the test**

In "the hero leads with projects, not the resume":
```ts
await expect(page.locator('#readme .facts th')).toHaveText(['focus', 'school', 'languages', 'leads']);
await expect(page.locator('#readme .facts td').last()).toContainText('15');
```

- [ ] **Step 2: Run it and see it fail**

Run: `npx playwright test tests/e2e/home.spec.ts`
Expected: FAIL, the last label is still `board`.

- [ ] **Step 3: Replace the last fact**

`{ label: 'leads', value: 'Electrical subteam of 15, Autonomous Motorsports Purdue' }`

- [ ] **Step 4: Run the tests**

Run: `npm test`
Expected: all green. If **only** "the home window is not cut off on a laptop screen" or "projects are above the fold on desktop" fails (the value wrapped to a third line), use the fallback value `15-engineer electrical subteam` and run again.

- [ ] **Step 5: Commit**

```bash
git add src/data/profile.ts tests/e2e/home.spec.ts
git commit -m "home: show the subteam lead role in the project summary"
```

---

### Task 3: `.v` for Verilog files, `.sv` for SystemVerilog

**Files:**
- Modify: `src/lib/projects.ts` (`treeFileName`)
- Modify: `src/components/FileTree.astro`, `src/pages/projects/[slug].astro` (pass `data.tags`)
- Modify: `content/projects/riscv-pipelined-core.mdx` (`fileName: riscv_core.v`), `content/projects/uart-controller.mdx` (`fileName: uart.v`)
- Modify: `AGENTS.md` (the `fileName` row), `docs/superpowers/specs/2026-12-19-portfolio-design.md` (the `fileName` default line and the `fileName` column for riscv/uart)
- Modify: `content/projects/_template.mdx` (the `fileName` comment, if it names a default)
- Test: `tests/unit/projects.test.ts`, `tests/e2e/workspace.spec.ts`

**Interfaces:**
- Produces: `treeFileName(id: string, fileName?: string, tags: string[] = []): string`. An explicit `fileName` wins. Otherwise it returns `<id with - → _>.sv` if `tags` contains `SystemVerilog` (compare with `tagSlug`), else `.v`.

- [ ] **Step 1: Write the failing unit test**

Replace "treeFileName derives a .sv name unless given one" with:
```ts
test('treeFileName picks .sv for SystemVerilog, .v otherwise, unless given a name', () => {
  expect(treeFileName('alu-8bit', undefined, ['Verilog', 'Datapath'])).toBe('alu_8bit.v');
  expect(treeFileName('simon-game', undefined, ['SystemVerilog', 'FPGA'])).toBe('simon_game.sv');
  expect(treeFileName('alu-8bit')).toBe('alu_8bit.v');
  expect(treeFileName('rtlmake', 'rtlmake.tsx', ['TypeScript'])).toBe('rtlmake.tsx');
});
```

- [ ] **Step 2: Run it and see it fail**

Run: `npx vitest run tests/unit/projects.test.ts`
Expected: FAIL, `alu_8bit.sv` received.

- [ ] **Step 3: Implement, pass `data.tags` at both call sites, and edit the two `fileName`s plus the docs**

- [ ] **Step 4: Update the e2e expectations**

`tests/e2e/workspace.spec.ts`: the tree order list becomes
`'rtlmake.tsx', 'riscv_core.v', 'simon_game.sv', 'uart.v', 'binary_to_bcd.v', 'fpga_calculator.v', 'alu_8bit.v'`.
The crumb row becomes `['/projects/uart-controller', 'projects / uart.v']`. Replace every remaining `riscv_core.sv` in that file with `riscv_core.v` (tab and status bar assertions around line 152). `simon_game.sv` stays.

- [ ] **Step 5: Run the tests**

Run: `npm test`
Expected: all green.

- [ ] **Step 6: Commit**

```bash
git add src/lib/projects.ts src/components/FileTree.astro "src/pages/projects/[slug].astro" content/projects AGENTS.md docs/superpowers/specs tests
git commit -m "tree: name Verilog files .v and SystemVerilog files .sv"
```

---

### Task 4: Shorter tag filter

**Files:**
- Modify: `src/data/profile.ts` (new export `filterTags`)
- Modify: `src/lib/projects.ts` (new `pickTags`)
- Modify: `src/pages/projects/index.astro`
- Modify: `AGENTS.md` (add a row to "Edit any part of the site": "Tag filter buttons on /projects | `src/data/profile.ts` → `filterTags`")
- Test: `tests/unit/projects.test.ts`, `tests/e2e/projects-index.spec.ts`

**Interfaces:**
- Produces: `export const filterTags = ['Verilog', 'SystemVerilog', 'FPGA', 'RISC-V', 'Verification', 'EDA'];` in `src/data/profile.ts`.
- Produces: `pickTags(all: TagInfo[], wanted: string[]): TagInfo[]` returns the entries of `all` whose slug equals `tagSlug(w)` for some `w` in `wanted`, in `wanted` order. Wanted tags that no project uses are skipped.
- Consumes: `collectTags`, `tagSlug`, `TagInfo` (unchanged).

`project-filter.ts` needs no change. It reads its known slugs from the rendered buttons, so a removed tag in `?tag=` already falls back to "All". Rows keep all their `data-tags`, and the project rows still show every tag as keywords.

- [ ] **Step 1: Write the failing tests**

Unit:
```ts
test('pickTags keeps the wanted tags that exist, in the wanted order', () => {
  const all = collectTags([project('a', { tags: ['Verilog', 'Tcl', 'FPGA'] }), project('b', { tags: ['FPGA'] })]);
  expect(pickTags(all, ['FPGA', 'RISC-V', 'Verilog']).map((t) => [t.tag, t.count])).toEqual([['FPGA', 2], ['Verilog', 1]]);
});
```
E2E (`projects-index.spec.ts`):
```ts
test('offers a short list of tag filters', async ({ page }) => {
  await page.goto('/projects');
  await expect(page.locator('[data-filter] button')).toHaveText([
    'All (7)', 'Verilog (5)', 'SystemVerilog (1)', 'FPGA (3)', 'RISC-V (1)', 'Verification (3)', 'EDA (1)',
  ]);
});

test('an old tag link that is no longer a filter shows everything', async ({ page }) => {
  await page.goto('/projects?tag=tcl');
  await expect(page.locator('[data-count]')).toHaveText('7 projects');
  await expect(page.locator('[data-filter] button[aria-pressed="true"]')).toHaveText('All (7)');
});
```

- [ ] **Step 2: Run them and see them fail**

Run: `npx vitest run tests/unit/projects.test.ts && npx playwright test tests/e2e/projects-index.spec.ts`
Expected: FAIL, `pickTags` is not exported, and there are 16 buttons.

- [ ] **Step 3: Implement `pickTags` and `filterTags`, and render `pickTags(collectTags(projects), filterTags)` in `src/pages/projects/index.astro`**

- [ ] **Step 4: Run the tests**

Run: `npm test`
Expected: all green, including the existing "filters by tag" and "reads the tag from the URL" tests (`verilog` and `risc-v` are still filters).

- [ ] **Step 5: Commit**

```bash
git add src/data/profile.ts src/lib/projects.ts src/pages/projects/index.astro AGENTS.md tests
git commit -m "projects: filter by six main tags instead of every tag"
```

---

### Task 5: Make the "live" dot clearly different from "runs on FPGA"

**Files:**
- Modify: `src/styles/global.css` (`.dot.live`, `.status.live::before`)
- Modify: `src/layouts/WorkspaceLayout.astro` (`.tab-item.live`)
- Modify: `AGENTS.md` (status row: `live` (pink)), `docs/superpowers/specs/2026-12-19-portfolio-design.md` (wherever live is described as teal / `--enable`)
- Test: `tests/e2e/workspace.spec.ts`

**Interfaces:**
- Consumes: the existing token `--clock` (dark `#f06ab4`, light `#c2388a`). Add no new token.

Decision: `live` uses `--clock` (pink). `hardware` stays `--ok` (green), `simulation` stays `--accent` (blue), `wip` stays `--caution` (yellow). Teal (`--enable`) is too close to green.

- [ ] **Step 1: Write the failing test**

```ts
test('live and hardware dots use different colors in both themes', async ({ page }) => {
  await page.goto('/');
  for (const theme of ['dark', 'light']) {
    await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
    const color = (slug: string) => page.locator(`${tree} a[data-slug="${slug}"] .dot`).evaluate((e) => getComputedStyle(e).backgroundColor);
    const clock = await page.locator(tree).evaluate((el) => {
      const probe = el.appendChild(document.createElement('i'));
      probe.style.color = 'var(--clock)';
      const c = getComputedStyle(probe).color;
      probe.remove();
      return c;
    });
    expect(await color('rtlmake')).toBe(clock);
    expect(await color('rtlmake')).not.toBe(await color('simon-game'));
  }
});
```
(`a11y.spec.ts` runs axe in both themes; if it has a non-text contrast check it covers Review Focus 5. If not, the `--clock` values are already AA for text against both canvases, which is stricter than 3:1, so no extra test is needed.)

- [ ] **Step 2: Run it and see it fail**

Run: `npx playwright test tests/e2e/workspace.spec.ts -g "live and hardware"`
Expected: FAIL, the dot is still `--enable`.

- [ ] **Step 3: Swap `var(--enable)` for `var(--clock)` in the three `live` rules only**

- [ ] **Step 4: Run the tests**

Run: `npm test`
Expected: all green (the existing tab test compares the tab edge to the dot color, so it covers the tab rule too).

- [ ] **Step 5: Commit**

```bash
git add src/styles/global.css src/layouts/WorkspaceLayout.astro AGENTS.md docs/superpowers/specs tests/e2e/workspace.spec.ts
git commit -m "status: give live its own color, distinct from runs on FPGA"
```

---

### Task 6: Tab bar: pinned readme, at most five tabs, current tab in view

**Files:**
- Modify: `src/layouts/WorkspaceLayout.astro` (the inline `<script is:inline>` after `.tabs`)
- Test: `tests/e2e/workspace.spec.ts`

**Interfaces:**
- Consumes: the existing `ws-tabs` sessionStorage list of `{ href, label, status? }`. Tabs already reset per browser tab, because they live in sessionStorage. Keep it that way.
- Produces: nothing for other tasks.

Rules (all in the inline script, plain JS, no imports):
1. `HOME = { href: '/', label: 'readme.md' }` is always the first tab. After `load()`, build `list = [HOME, ...rest without '/']`. On the home page itself, `here` replaces `HOME` as today.
2. `MAX_TABS = 5`, counting readme. After adding `here`, while `list.length > MAX_TABS`, remove the first entry whose `href` is neither `'/'` nor `here.href`.
3. The readme tab never gets a close button. Others get one as today, still only when `list.length > 1`.
4. After `render()`, if the current `.tab-item` ends past the bar's right edge, set `bar.scrollLeft += cur.getBoundingClientRect().right - bar.getBoundingClientRect().right`. Do not use `scrollIntoView`, because it can scroll the page.

- [ ] **Step 1: Write the failing tests**

```ts
test('readme.md is always the first tab and cannot be closed', async ({ page }) => {
  await page.goto('/projects/uart-controller');
  const tabs = page.locator('.pane .tabs .tab');
  await expect(tabs).toHaveText(['readme.md', 'uart.v']);
  await expect(page.getByRole('button', { name: 'Close readme.md' })).toHaveCount(0);
  await tabs.first().click();
  await expect(page).toHaveURL(/\/$/);
});

test('keeps at most five tabs, dropping the oldest project', async ({ page }) => {
  await page.goto('/');
  for (const slug of ['simon-game', 'riscv-pipelined-core', 'binary-to-bcd', 'fpga-calculator', 'alu-8bit']) {
    await page.locator(`${tree} a[data-slug="${slug}"]`).click();
    await expect(page).toHaveURL(new RegExp(`/projects/${slug}$`));
  }
  await expect(page.locator('.pane .tabs .tab')).toHaveText(['readme.md', 'riscv_core.v', 'binary_to_bcd.v', 'fpga_calculator.v', 'alu_8bit.v']);
});

test('on a phone the current tab is in view', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  for (const slug of ['simon-game', 'riscv-pipelined-core', 'fpga-calculator', 'binary-to-bcd']) await page.goto(`/projects/${slug}`);
  const bar = (await page.locator('.pane .tabs').boundingBox())!;
  const cur = (await page.locator('.pane .tab-item.current').boundingBox())!;
  expect(cur.x + cur.width).toBeLessThanOrEqual(bar.x + bar.width + 1);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});
```
(On a phone the tree is a closed disclosure, so the last test navigates with `goto`. sessionStorage survives `goto` in the same page.)

- [ ] **Step 2: Run them and see them fail**

Run: `npx playwright test tests/e2e/workspace.spec.ts -g "tab"`
Expected: the three new tests FAIL. The existing "opened projects stay as tabs…" test still passes.

- [ ] **Step 3: Implement rules 1–4 in the inline script**

- [ ] **Step 4: Run the tests**

Run: `npm test`
Expected: all green, including "opened projects stay as tabs, colored like their status dot, and can be closed" and "the tree head lines up with the tab bar".

- [ ] **Step 5: Commit**

```bash
git add src/layouts/WorkspaceLayout.astro tests/e2e/workspace.spec.ts
git commit -m "tabs: pin readme.md, cap at five, keep the current tab in view"
```

---

### Task 7: Final check

- [ ] **Step 1:** `npm test`. Expected: all green.
- [ ] **Step 2:** `npm run dev`. At 1470×800, the home page shows the hero, the four facts (with `leads`), all three design-runs rows and the status bar without scrolling. At 375px nothing scrolls sideways. Toggle light/dark and confirm the pink live dot is visible on the tree and the projects list.
- [ ] **Step 3:** `git log --oneline feat/vivado-workspace..HEAD` shows six commits, one per task. Do not push.

---

## Not in this plan (decisions for Rutam, not code)

- **Hardware evidence and Vivado numbers** (review items 1–2): Rutam adds these later. When they arrive, swap the RISC-V `highlight` for a hardware number and add the figures to its Results section.
- **Resume, `UART parity checking`:** `rutamt/UART_verilog` (`baud_gen.v`, `uart_tb.v`) has no parity logic. Recommended: remove "parity checking" from the resume. This is the one resume mismatch worth fixing, because an interviewer could ask about it.
- **Resume, `RV32I`:** the site says "RV32I subset". Optional: say "subset of RV32I" on the resume too.
- **`docs/source/resume-source.pdf`** is an older resume with a phone number and GPA. It's git-ignored, but don't send it to anyone.
