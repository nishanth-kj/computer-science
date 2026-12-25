<div align="center">

<img src="public/logo.svg" alt="Computer Science Handbook logo" width="96" height="96" />

# Computer Science Handbook

A free road from your first program to expert-level computer science: narrated lessons, simulations, and practice questions.

[![CI and Deploy](https://github.com/nishanth-kj/computer-science/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/nishanth-kj/computer-science/actions/workflows/deploy.yml)
![Angular 20](https://img.shields.io/badge/Angular-20-DD0031?logo=angular&logoColor=white)
![TypeScript 5.9](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)

[Live site](https://computer-science.site) · [Documentation](docs/README.md) · [Report an issue](https://github.com/nishanth-kj/computer-science/issues)

</div>

## Overview

Each lesson opens with a narrated flow diagram, then explains what the idea is, why it matters, how it works, and which mistakes to avoid. It ends with a quiz and links to primary sources. Many lessons also have code or an interactive simulation, such as a CPU scheduler, a TCP handshake, or a B+ tree. Subjects are ordered as a road map with an estimated study time for each course. A timed full-length test covers all core subjects.

The site is a static Angular app. It has no server, database, or user accounts. Every catalog page is written out as HTML at build time, so its text is available before JavaScript runs.

## What's covered

| Area | Lessons | Subjects |
| --- | ---: | --- |
| Programming | 126 | Programming Fundamentals, Programming Languages, Object-Oriented Design, Data Structures & Algorithms |
| Mathematics | 69 | Discrete Mathematics, Engineering Mathematics |
| Computer Hardware | 49 | Digital Logic, Computer Organization & Architecture, Embedded Systems & IoT |
| Theory & Compilers | 42 | Theory of Computation, Compiler Design |
| Operating Systems | 70 | Operating Systems, Linux & the Shell |
| Databases | 68 | Databases / DBMS |
| Networks | 95 | Computer Networks |
| Aptitude | 19 | Reasoning & Aptitude |
| Languages in Depth | 69 | C Programming, C++ Programming, Rust Programming, Java Programming, Python Programming, JavaScript Programming, TypeScript Programming |
| Software Engineering | 90 | Software Engineering, Web Development, Mobile Development, DevOps & Cloud, Human–Computer Interaction |
| Cybersecurity | 22 | Cybersecurity |
| Large Systems | 49 | Distributed Systems, System Design, Parallel Computing |
| AI & Graphics | 142 | Artificial Intelligence, Machine Learning, Deep Learning, Natural Language Processing, Large Language Models, Computer Vision, Search & Recommendation, Robotics, Computer Graphics |
| **Total** | **910** | |

## Quick start

You need Node.js `^20.19`, `^22.12`, or `>=24`. CI uses Node 24.

```bash
git clone https://github.com/nishanth-kj/computer-science.git
cd computer-science
npm install
npm start
```

Open [http://localhost:4200](http://localhost:4200).

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Starts the development server on port 4200 |
| `npm run build` | Builds the site into `dist/`, prerenders the pages, and runs the audits |
| `npm run watch` | Rebuilds in development mode when files change |
| `npm run check:content` | Checks every lesson, question, and link for missing or broken parts |
| `npm run catalog` | Rebuilds the lesson catalog and study times after a content change |
| `npm test` | Runs the tests with Vitest |

See [docs/development.md](docs/development.md) for the build steps and troubleshooting.

## Project structure

```text
src/
  app/
    app.routes.ts     Addresses; lesson routes come from the catalog
    components/       Reusable parts: navigation, player, quiz, road map, simulations
    layout/           App shell
    pages/            One folder per kind of page, with its test
    services/         SEO tags, consent, analytics, and ads
  data/content/
    subjects/         One file per subject: lessons, questions, and links
    sections.json     Subject names and descriptions
    section-groups.json   The road map, in order
    catalog.json      Generated index of every lesson
  lib/                Content lookup, languages, narration, theme
public/               Files copied to the site root
scripts/              Content check, catalog, sitemap, prerender, and site audit
docs/                 Project documentation
```

## Adding a topic

1. Add the lesson, its practice questions, and its links to `src/data/content/subjects/<section>.json`.
2. Run `npm run check:content`, `npm test`, and `npm run build`.

That one file is all you edit. The page, its address, the study time, search, and the sitemap follow from it. The [content guide](docs/content-guide.md) covers every field. The [editorial standards](docs/editorial-standards.md) describe what a good lesson contains.

## Deployment

A push to `main` tests, builds, and deploys the site to GitHub Pages through [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). Pull requests are tested and built but not deployed.

Analytics, advertising, and support links are off by default. [docs/deployment.md](docs/deployment.md) explains how to configure them.

## Contributing

Corrections, clearer explanations, and new topics are welcome.

1. [Open an issue](https://github.com/nishanth-kj/computer-science/issues) for an error or a larger proposal.
2. Create a branch and make your change.
3. Run `npm test` and `npm run build`.
4. Open a pull request that says what changed and why.

## Documentation

- [Architecture](docs/architecture.md)
- [Content guide](docs/content-guide.md)
- [Development](docs/development.md)
- [Deployment](docs/deployment.md)
- [Editorial standards](docs/editorial-standards.md)
- [All documentation](docs/README.md)
