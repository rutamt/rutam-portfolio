# Rutam Tasgaonkar, engineering portfolio

A static Astro site styled as an editor workspace. Projects are MDX files; see [AGENTS.md](AGENTS.md) for the full guide.

## Develop

Needs Node 22 (see `.node-version`).

```sh
npm install
npx playwright install chromium   # once, for the browser tests
npm run dev                       # http://localhost:4321
npm test                          # unit tests, build, browser tests
```

## Add a project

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
   | `status` | yes | `live` (teal) · `hardware` (green) · `simulation` (blue) · `wip` (yellow) |
   | `statusLabel` | no | overrides the label, e.g. `runs on FPGA` |
   | `fileName` | no | the name shown in the file tree; default `<slug_with_underscores>.sv`, e.g. `rtlmake.tsx` |
   | `githubUrl` / `liveUrl` | no | full URLs; the links only appear if set |
   | `featured` | no | `true` = shown on the home page and listed first in the tree (keep it to about 3) |
   | `draft` | no | `true` hides it from the production build |
3. **Write the body** under the four headings `## Problem`, `## Architecture`, `## Solution`, `## Results`. Use fenced code blocks with a language (```` ```verilog ````) and keep snippets ≤ 25 lines with a source link.
4. **Add images**, if any, to `public/projects/<slug>/` and reference them as `/projects/<slug>/<file>`. Start the body with `## Problem`, never an image, and put each image or video in `<Figure src="…" alt="…">Caption.</Figure>` (add `rtlmake` to a diagram drawn in RTLMake).
5. **Run** `npm run dev` to preview, then `npm test`, then commit and push. Cloudflare redeploys `main` automatically.

To remove a project, delete its `.mdx` file and its `public/projects/<slug>/` folder. To hide one temporarily, set `draft: true`.

## Deploy to Cloudflare Workers

Workers & Pages → Create → import the Git repository, then:

| Setting | Value |
|---|---|
| Project name | `rutam-portfolio` (must match `name` in `wrangler.jsonc`) |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Root directory | `/` |
| Build variable | `SITE_URL=https://rutam.app` |
| Production branch | `main` |

After the first deploy, add `rutam.app` under the Worker's Settings → Domains & Routes.

`wrangler.jsonc` serves `dist/` as static assets, so no adapter or Worker script is needed. Node comes from `.node-version`, and `public/_headers` is applied automatically.

## Update the resume

Replace `public/resume/Rutam_Tasgaonkar_Resume.pdf` and keep the file name. Check that it has no phone number, GPA or graduation year first.

## Structure

```
content/projects/   one .mdx per project (+ _template.mdx)
public/             images, resume, favicon, _headers
src/data/           profile.ts: everything that isn't a project
src/lib/            pure, unit-tested logic
src/styles/         tokens.css (colors) and global.css
src/layouts/        page frames
src/components/     UI pieces
src/pages/          routes
tests/              unit (Vitest) and e2e (Playwright)
```
