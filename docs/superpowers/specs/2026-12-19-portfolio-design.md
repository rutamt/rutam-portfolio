# Rutam Tasgaonkar — Engineering Portfolio: Design Spec

Status: **APPROVED 2026-12-19** (stack, design direction "D3 Workspace", content decisions).
Sources of truth, in order: this spec → `docs/source/resume-source.pdf` (private, git-ignored) → rutam.lovable.app (migrated 2026-12-19).
Visual reference: `design/reference/workspace.html` + `design/reference/base.css`. Match them; where they conflict with this spec, the spec wins.

---

## 1. Subject, audience, job

- **Subject:** a Purdue computer-engineering student who designs digital hardware (RTL, FPGA, verification) and builds EDA tooling (RTLMake).
- **Audience:** hardware/silicon recruiters and engineers. **They give the site ≤ 90 seconds.**
- **Primary job:** within the first screen, answer *who, what, proof, contact*; make every project reachable in one click and the resume reachable from every page.

### 1.1 The 90-second rule (applies to every decision)
- Above the fold on a 1280×800 screen: name, role line, bio, contact links, and the full list of projects (the file tree) with proof status.
- Every project line leads with a concrete outcome (`highlight`), never adjectives.
- Recruiter keywords (Verilog, SystemVerilog, Vivado, Tcl, RISC-V, FPGA…) are visible as text, not hidden in images.
- The resume is one click away in the header on every page.
- No decoration sits between the visitor and the projects. No "looking for internships" line, no GPA, no graduation year anywhere on the site.

## 2. Tech stack (approved)

| Concern | Choice |
|---|---|
| Framework | **Astro** (latest stable), `output: 'static'`, no adapter |
| Content | Content collection `projects` via `glob()` over repo-root `content/projects/*.mdx`, Zod-validated |
| Styling | Plain CSS custom properties + component-scoped `<style>`. No Tailwind, no UI framework |
| Fonts | Self-hosted Fontsource: `@fontsource/ibm-plex-sans` (400, 500, 600), `@fontsource/ibm-plex-sans-condensed` (600, 700), `@fontsource/ibm-plex-mono` (400, 500) |
| Client JS | Vanilla, progressive enhancement only: theme toggle, home preview pane, projects tag filter, mobile tree disclosure needs none (`<details>`) |
| Extras | `@astrojs/mdx`, `@astrojs/sitemap` |
| Tests | Vitest (pure logic), Playwright + `@axe-core/playwright` (pages, a11y), `astro check` |
| Hosting | Cloudflare Pages — build `npm run build`, output `dist`, Node 22 |

## 3. Design: "Workspace"

### 3.1 Concept
The site is an editor workspace. A row of **file tabs** is the header. Below it, a framed **workspace**: a left **file tree** listing every project as a file (with a colored status dot showing how far it is proven), and a right **pane** that shows the current page. Home's pane is `readme.md` (who you are + featured projects); clicking a featured file on home opens a **preview** of that project in the pane without leaving the page. Every page keeps the tree, so every project is always one click away.

**The one bold element:** the workspace itself (tree + pane). Everything inside the pane is quiet, readable sans-serif.

### 3.2 Color tokens — RTLMake dark theme (dark values verbatim) + derived light theme

| Token | Dark | Light | Use |
|---|---|---|---|
| `--canvas` | `#1a2030` | `#f5f6fa` | page and pane background |
| `--surface` | `#262e43` | `#ffffff` | tree sidebar, active tab, code blocks, hover rows |
| `--surface-hover` | `#323b54` | `#eceef6` | hovered tree item |
| `--line` | `#3a445e` | `#d6dbe7` | all borders and dividers |
| `--ink` | `#e4e8f1` | `#1c2330` | text |
| `--muted` | `#a0a9bc` | `#566074` | secondary text, metadata |
| `--accent` | `#8795ff` | `#4a56d8` | links, active-tab bar, focus ring, primary button |
| `--accent-soft` | `#38406e` | `#e2e5ff` | selected tree item background |
| `--on-accent` | `#12162a` | `#ffffff` | text on accent |
| `--clock` | `#f06ab4` | `#c2388a` | reserved: waveform/clock imagery in figures |
| `--reset` | `#eca84e` | `#a8650f` | reserved: warnings in figures |
| `--enable` | `#3fc9b8` | `#11806f` | status `live` |
| `--ok` | `#6fd39b` | `#1d8550` | status `hardware` |
| `--problem` | `#ff8089` | `#c63543` | form/404 error text |
| `--caution` | `#f2c14e` | `#8f6c00` | status `wip` |

Status → color: `live`=`--enable`, `hardware`=`--ok`, `simulation`=`--accent`, `wip`=`--caution`. Theme default follows `prefers-color-scheme`; toggle persists in `localStorage.theme`.

### 3.3 Type
- **IBM Plex Sans** — body and UI. Body `1.0625rem/1.6`. Prose measure ≤ 40rem.
- **IBM Plex Sans Condensed** — `h1`, `h2`. Weights 700 (h1), 600 (h2). h1 `clamp(2.75rem, 6vw, 4.5rem)`, line-height .95, letter-spacing −.015em. h2 `1.5rem` (in pane sections) or `clamp(2rem, 4vw, 2.75rem)` (preview/case-study titles).
- **IBM Plex Mono** — only for: tabs, file tree, crumbs, dates, keywords, status labels, code. Size `.8125rem` (tree/tabs `.875rem`). Lowercase/sentence case, never all-caps.

### 3.4 Layout
```
desktop ≥ 48rem
[top.sv][projects/][about.md][resume.pdf] ................. [light]   ← tabs (mono)
┌───────────────┬──────────────────────────────────────────────┐
│ projects/     │ readme.md                         ← crumb     │
│ ● rtlmake.tsx │ Rutam Tasgaonkar                  ← h1        │
│ ● riscv_core… │ RTL design & EDA tooling                      │
│ ● uart.sv     │ bio…                                          │
│ ○ alu_8bit.sv │ GitHub  LinkedIn  email                       │
│ …             │ ─────────────────────────────                 │
│ more          │ RTLMake ● live                                │
│ ○ about.md    │ 1,000+ visitors                               │
│ ○ resume.pdf  │ …                                             │
│ legend        │                                               │
└───────────────┴──────────────────────────────────────────────┘
(home only, below the workspace)  Experience | Skills
footer
```
- Container max 72rem, fluid side padding `clamp(1rem, 4vw, 2.5rem)`. Left-aligned everywhere.
- Workspace: grid `15rem | minmax(0,1fr)`, 1px `--line` border, radius 6px, min-height 34rem. Sidebar `--surface`; pane `--canvas`, padding `3rem clamp(1.25rem,4vw,3.5rem)`.
- Sidebar is `position: sticky; top: 0; align-self: start; max-height: 100vh; overflow:auto` inside the workspace so it stays visible on long case studies.
- **< 48rem:** workspace becomes one column; the tree becomes `<details class="tree">` with `<summary>projects/ (N files)</summary>`, closed by default, above the pane. Tabs scroll horizontally.
- Radii: workspace 6px, buttons 4px, code blocks 4px, nothing else rounded. No shadows except none. No card grids.

### 3.5 Components (visual contract)
- **Tabs:** mono `.875rem`, padding `1rem 1.25rem`, separated by 1px `--line`. Active tab: `--surface` background + `inset 0 2px 0 var(--accent)` top bar, `aria-current="page"`. Active rules: `/` → `top.sv`; `/projects` and `/projects/*` → `projects/`; `/about` → `about.md`; `/resume` → `resume.pdf`. No resume link downloads; all open `/resume`. Theme toggle is the right-most tab, text = target theme (`light`/`dark`).
- **File tree:** group headings `projects/` and `more` (mono `.75rem`, `--muted`). Items: 7px status dot + file name, padding `.3rem 1rem .3rem 1.75rem`. Hover → `--surface-hover`. Current file (`aria-current="page"` or the open preview) → `--accent-soft` + `inset 2px 0 0 var(--accent)`. Projects without status show a `--line` dot. Legend at the bottom lists the status colors that appear.
- **Status chip:** dot + mono `.75rem` label in the status color.
- **Project row** (projects index): title (600) + status chip, `highlight` in `--ink` weight 600 followed by the summary in `--muted`, keyword list (mono), right column with date and repo/live links. Hover → `--surface` + 2px accent inset bar. Exactly as `.proj` in `base.css`.
- **Primary button:** `--accent` bg, `--on-accent` text, weight 600, padding `.55rem 1rem`, radius 4px.

### 3.6 Motion
- One page-load moment on home only: tree items fade in with a 30ms stagger (opacity 0→1, 150ms each), pane content fades in after (200ms). Nothing else animates on load.
- Interaction: hover/focus transitions 150ms; preview swap = 150ms opacity fade.
- `prefers-reduced-motion: reduce` disables all animation and transition.

### 3.7 Anti-defaults
No gradients, no card grids, no shadows, no ALL-CAPS, no `→` on links, no middle-dot meta strings, no numbered markers, no big-stat tiles, no GPA/graduation year, no availability line. Mono is limited to the uses listed in §3.3.

## 4. Pages (all inside the workspace; the tree is on every page)

1. **`/`** — pane = `readme.md`: h1 name, role line, bio, contact links (GitHub, LinkedIn, email address shown in full), then the featured list (title, status chip, `highlight`). Below the workspace: Experience and Skills. **Preview enhancement:** with JS, clicking a featured file in the tree or the featured list swaps the pane to a preview (`crumb projects / <file>`, h2 title, status, date, summary, keywords, "Read the case study" button, repo/live links), moves focus to the preview heading, and sets `location.hash` to the slug; the crumb `readme.md` returns. Loading `/#<slug>` opens that preview. Without JS, the links go to `/projects/<slug>`.
2. **`/projects`** — pane: crumb `projects/`, h1 `Projects`, one-line intro, tag filter (buttons with counts, `?tag=` URL state, live region "N projects"), all project rows newest first. Without JS: all rows, filter hidden.
3. **`/projects/[slug]`** — pane: crumb `projects / <file>`, h1 title, meta line (status chip, date, role), links (Repository / Live site, only if present), keywords, optional cover image, then MDX body with `## Problem`, `## Architecture`, `## Solution`, `## Results`. Tree marks this file current. Footer of pane: link `All projects`.
4. **`/about`** — pane: crumb `about.md`, h1 `About`, ≤3 short paragraphs, education (school + degree only), contact links, primary button `View resume`.
6. **`/resume`** — pane: crumb `resume.pdf`, h1 `Resume`, `Download PDF` and `Open in a new tab`, then the PDF in place: the browser's viewer on desktop, PDF.js elsewhere (added 2026-12-19 at Rutam's request).
5. **`/404`** — pane: crumb `404`, h1 `File not found`, one sentence, links to `top.sv` (/) and `projects/`.

## 5. Content model — `content/projects/<slug>.mdx`

```yaml
title: string            # required
date: YYYY-MM-DD         # required; project start; sort key
summary: string          # required; ≤ 200 chars; plain text; lead with the outcome
highlight: string        # required; ≤ 40 chars; one concrete proof, e.g. "1,000+ visitors"
tags: string[]           # required, ≥ 1; display case, e.g. "Verilog"
role: string             # required, e.g. "Solo"
status: live | hardware | simulation | wip   # required
statusLabel: string      # optional override of the default label
fileName: string         # optional; tree file name; default "<slug with - replaced by _>.sv"
githubUrl: url           # optional
liveUrl: url             # optional
featured: boolean        # default false; featured = shown on home, listed first in tree
coverImage: string       # optional; e.g. /projects/<slug>/cover.png
coverAlt: string         # required when coverImage is set
draft: boolean           # default false; drafts excluded from production builds
```
Default status labels: `live` → "live", `hardware` → "runs on hardware", `simulation` → "verified in sim", `wip` → "in progress".
Files starting with `_` are ignored (`_template.mdx`). Images go in `public/projects/<slug>/`.
Tree order: featured (newest first), then the rest (newest first).

## 6. Content (copy source of truth)

### Identity (`src/data/profile.ts`)
- Name **Rutam Tasgaonkar**; role line **RTL design & EDA tooling**
- Bio: *Computer engineering student at Purdue. I design digital hardware in Verilog and SystemVerilog, and build the tools to draw and simulate it.*
- Links: GitHub `https://github.com/rutamt`, LinkedIn `https://www.linkedin.com/in/rutam-tasgaonkar/`, email `tasgaonkar.rutam@gmail.com`. No phone number anywhere.
- Location: West Lafayette, IN.
- Resume path: `/resume/Rutam_Tasgaonkar_Resume.pdf` (from `docs/source/resume-general.pdf`, which Rutam supplies; never publish `resume-source.pdf`).

### Projects

| slug | title | date | featured | status (label) | highlight | fileName | tags | githubUrl | liveUrl |
|---|---|---|---|---|---|---|---|---|---|
| `rtlmake` | RTLMake | 2026-09-01 | yes | live | 1,000+ visitors | `rtlmake.tsx` | TypeScript, React, EDA, Simulation | — (closed source) | https://rtlmake.com |
| `riscv-pipelined-core` | 5-Stage Pipelined RISC-V Core | 2026-07-01 | yes | hardware ("runs on FPGA") | 5-stage pipeline on a Basys 3 | `riscv_core.sv` | Verilog, RISC-V, FPGA, Tcl, Vivado | https://github.com/rutamt/basic-riscv-processor | — |
| `uart-controller` | UART Controller | 2026-05-01 | yes | simulation | 16x oversampled receiver | `uart.sv` | Verilog, FSM, Verification | https://github.com/rutamt/UART_verilog | — |
| `alu-8bit` | 8-Bit ALU | 2026-01-01 | no | simulation | Exhaustively verified | `alu_8bit.sv` | Verilog, Datapath | https://github.com/rutamt/ALU8Bit | — |
| `binary-to-bcd` | Binary-to-BCD Converter | 2026-01-01 | no | simulation | Verified on all 256 inputs | `binary_to_bcd.sv` | Verilog, Combinational | https://github.com/rutamt/binary-to-bcd | — |
| `fpga-calculator` | Basys 3 FPGA Calculator | 2026-01-01 | no | hardware ("runs on FPGA") | Flicker-free 4-digit display | `fpga_calculator.sv` | Verilog, FPGA, Tcl, Vivado | https://github.com/rutamt/fpga_calculator | — |

All roles: `Solo`. Case-study facts (write prose only from these; invent nothing):
- **rtlmake:** free browser RTL diagram designer unifying 4 diagram types (RTL, block, state machine, waveform) with basic simulation; 1,000+ visitors; SystemVerilog export from schematics; A* orthogonal wire routing; combinational-loop detection with Tarjan's algorithm; 30+ component library; cycle-by-cycle simulation; 10,000-cycle waveform history; export to 5 formats incl. PDF and LaTeX; GitHub Actions CI running lint, build, ~180 test files (110 unit, 70 browser) on every PR. Closed source: no snippet; screenshot TODO.
- **riscv-pipelined-core:** synthesizable 32-bit RV32I core in Verilog; 5-stage pipeline (IF/ID/EX/MEM/WB); data forwarding and hazard stalling; verified with directed RISC-V assembly programs in self-checking, cycle-accurate testbenches; Vivado synthesis/implementation automated with Tcl; brought up on a Basys 3 (Artix-7).
- **uart-controller:** 8-bit UART transceiver; FSM-controlled framing; configurable parity; shift registers; 16x oversampled receiver; parameterized baud divisor; self-checking testbench; random-byte loopback with no dropped frames; debugged serial timing in EPWave; Icarus Verilog.
- **alu-8bit:** combinational; add, sub, AND, OR, XOR, NOT, shifts; flags zero/carry/overflow/negative; exhaustive/randomized testbench vs. a reference model; built with Icarus Verilog on EDA Playground.
- **binary-to-bcd:** double dabble (shift-and-add-3); 8-bit unsigned in, 3 BCD digits out; combinational; verified across all 256 inputs; drives seven-segment output in other projects.
- **fpga-calculator:** Basys 3; slide-switch and button input with debouncing; 4-digit multiplexed seven-segment output, flicker-free; pairs the ALU with display logic; scripted, reproducible Vivado build with Tcl.

Code snippets: real excerpts (≤ 25 lines, unmodified) from the public repos with a source link; if unreachable, omit and leave `{/* TODO(rutam): add a real snippet */}`. Never present generated code as Rutam's.

### Experience
1. SoC Design Engineer — SoC Extension Technologies (Vertically Integrated Projects), Purdue — 2026-08 → now — Architected the top-level control FSM for a 4-person FPGA Simon game; defined interfaces to LFSR memory, input debouncers and display drivers.
2. Electrical Subteam Lead — Autonomous Motorsports Purdue — 2026-01 → now — Leads 15 engineers across a custom BMS and an inertial reference system; designed an anti-spark PCB that cut inrush current by 90%.
3. Programmer — Google Developer Group, Purdue — 2025-08 → now — Python RAG pipelines over team wikis; real-time sync for a Firebase + Gemini app.

Education (about page only): Purdue University — B.S. Computer Engineering. Coursework: Digital Systems Design, Data Structures in C, Circuit Analysis, ASIC Design Lab. **No GPA, no graduation year.**

### Skills
- rtl & eda: Verilog, SystemVerilog, Vivado, Icarus Verilog, EPWave
- scripting: Python, Tcl, Bash, Perl, C
- hardware: Basys 3 / Artix-7, KiCad, LTspice
- software: TypeScript, React, Git, GitHub Actions

### About prose
Purdue computer-engineering student focused on digital design, RTL, and FPGA systems; writes mostly Verilog/SystemVerilog plus Python and C; builds RTLMake; leads an electrical subteam on an autonomous race car; from Richmond, VA. Interests: high-speed hardware, EVs, F1, NBA, NFL, Purdue sports, reading, food.

## 7. Non-functional
- Lighthouse ≥ 95 in all four categories on `/` and one project page.
- WCAG 2.2 AA: zero serious/critical axe violations in both themes; visible focus ring (2px `--accent`, 3px offset); skip link; one `h1` per page; tree is a `<nav aria-label="Project files">`.
- 320–1920px with no horizontal scroll.
- No theme flash; blocked `localStorage` never throws.
- Fonts self-hosted; no third-party requests at runtime.

## 8. Decisions log
- 2026-12-19: Every project (not only featured) previews in the home pane. Resume page: new-tab link beside the title, download under the document. Logo letters are Space Grotesk Bold outlines; the header logo and favicon are the same solid tile (the chip was dropped).
- 2026-12-19: New mark, replacing the Space Grotesk "RT": a clock edge standing in for the "r", then an all-straight "t", on a navy tile in both themes (header and favicon).
- 2026-12-19: The theme button is the standard Lucide sun/moon icon (a custom straight-edged pair was tried and rejected). The header name is Space Grotesk Bold.
- 2026-12-19: The RT mark is a chip package; the tree gains `about/readme.md` (home) above `projects/`, and is no longer sticky (overrides §3.4).
- 2026-12-19: Rutam's direction, overriding §3–§4 where they differ: a traditional header (RT monogram, Home, Projects, About, Resume) replaces the file tabs; the file tree keeps file names, without status dots, `more` group or legend; status words are neutral with a colored dot; container 92rem, prose measure 44rem.
- 2026-12-19: Stack approved. RISC-V is 5-stage pipelined. UART has configurable parity. Resume: general version to be supplied (`docs/source/resume-general.pdf`). No availability line. RTLMake closed source. GPA and graduation year removed from the site. Design D3 "Workspace" chosen over notebook/datasheet/schematic/waveform/figures explorations; header tabs and RTLMake palette from Rutam's direction.
- Deferred: Simon-game VIP work and anti-spark PCB as project pages (see `docs/ROADMAP.md`).
