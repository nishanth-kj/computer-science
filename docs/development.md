# Development

## Setup

You need npm and Node.js `^20.19`, `^22.12`, or `>=24`, as required by the Angular CLI. CI uses Node 24.

```bash
git clone https://github.com/nishanth-kj/computer-science.git
cd computer-science
npm install
npm start
```

The site opens at [http://localhost:4200](http://localhost:4200). The server listens on `0.0.0.0`, so other devices on your network can reach it.

No environment variables are needed. Import files under `src/` with the `@/` alias, for example `@/lib/content`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Development server on port 4200 |
| `npm run build` | Full production build with prerendering and audits |
| `npm run check:content` | Checks every lesson, question, and link |
| `npm run catalog` | Rebuilds `catalog.json` after a content change |
| `npm run watch` | Development build that repeats on changes |
| `npm test` | `ng test`, using Vitest |
| `npm run ng -- <command>` | Any Angular CLI command |

## Tests

```bash
npx ng test --watch=false
```

This is the command CI uses, and it exits when the tests finish. `ng test` runs every `*.spec.ts` file under `src/` with Vitest.

- `src/lib/content/content.spec.ts` tests addresses, search, study times, subject loading, and the quiz builder.
- `src/lib/content/mock-test.spec.ts` tests how the full-length test is drawn and scored.
- `src/lib/speech.spec.ts` tests how symbols and formulas are read aloud.
- Each page has a spec next to it. They share providers from `src/app/pages/page-spec.ts`.
- Content itself is checked by `npm run check:content`, not by the tests.

## Build steps

`npm run build` runs these in order and stops at the first failure. Steps 1 to 3 are the `prebuild` script in `package.json`, and steps 5 to 7 are `postbuild`:

| # | Step | Result |
| --- | --- | --- |
| 1 | `scripts/audit-content.mjs` | Stops the build if a lesson, question, or link is broken |
| 2 | `scripts/build-catalog.mjs` | Writes `src/data/content/catalog.json` |
| 3 | `scripts/generate-sitemap.mjs` | Writes `public/sitemap.xml`, `public/robots.txt`, and `public/llms.txt` |
| 4 | `ng build` | Compiles the app and copies `public/` into `dist/` |
| 5 | `scripts/configure-site.mjs` | Writes `dist/site-config.js` and `dist/ads.txt`, and sets the AdSense tag |
| 6 | `scripts/prerender.mjs` | Writes an HTML file per page, and `404.html` |
| 7 | `scripts/audit-built-site.mjs` | Checks the sitemap, page metadata, `robots.txt`, and AdSense files |

Do not run the tests during a build. Both use `dist/`. The order of the steps matters: prerendering copies the `index.html` that step 5 has finished editing.

Steps 2 and 3 change tracked files. Commit them when content changes. See [deployment](deployment.md) for the build variables.

## Troubleshooting

| Problem | Check |
| --- | --- |
| A new lesson shows "not found" | Run `npm run catalog`. Routes come from `catalog.json`. |
| A simulation is missing | Check `src/lib/viz-ids.ts` and `src/app/components/viz/registry.ts`. |
| Colours flash or change while loading | `public/boot.css` and `src/styles.css` have different values. |
| `dist/index.html not found` | Run `npm run build`; the later scripts need the output of `ng build`. |
| The sitemap audit reports a wrong origin | Use the same `SITE_ORIGIN` for every step. Without it, scripts use the `CNAME` file. |
| Port 4200 is in use | Run `npx ng serve --port 4300`. |
| Analytics or ads do not load locally | This is expected. They need valid build variables and the visitor's consent. |

## Angular agent skills

The official Angular skills from [angular/skills](https://github.com/angular/skills) can guide AI coding agents that read `.claude/skills/`. The project uses two:

- `.claude/skills/angular-developer`: Angular guidance on components, signals, routing, forms, testing, and related subjects, with reference files.
- `.claude/skills/angular-new-app`: creating a new Angular app with the CLI.

`.claude/` is listed in `.gitignore`, so a fresh clone does not contain them. Copy both folders from the source repository into `.claude/skills/`. They do not affect the build.
