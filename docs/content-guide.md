# Content guide

A lesson lives in one place: the file of its subject in `src/data/content/subjects/`. Read the [editorial standards](editorial-standards.md) before writing.

## Add a topic

### 1. Add the lesson

Add an object to `lessons` in `src/data/content/subjects/<section>.json`. Its position in the list is its place in the course.

```json
{
  "slug": "example-topic",
  "section": "os",
  "title": "Example Topic",
  "summary": "One sentence that defines the topic.",
  "level": "beginner",
  "prereqs": ["what-is-os"],
  "related": ["kernel"],
  "tags": ["os"],
  "what": "…",
  "why": "…",
  "mental": "…",
  "points": ["…", "…", "…"],
  "steps": ["…", "…", "…"],
  "usage": ["…"],
  "mistakes": ["…"],
  "interview": [{ "q": "…", "a": "…", "level": "beginner" }, { "q": "…", "a": "…", "level": "beginner" }]
}
```

The slug must be unique across all subjects, and it becomes the last part of the address. The [fields are listed below](#topic-fields).

Write `steps` to be heard as well as read: short sentences, in order, each naming the thing that acts.

### 2. Add questions and links

In the same file:

- `questions`: at least two original practice questions. `type` is `one`, `many`, or `number`. `answer` holds the positions of the correct options, or the lowest and highest accepted number.
- `links`: one to three pages under the lesson's slug. Prefer primary sources, and open each link before adding it.
- `formulas` (optional): results worth knowing by heart, each with a `title` and a `text`. The subject page lists them.

A lesson can also have a worked example: an `h3` block with the id `worked-example` in `extra`, followed by paragraphs.

```json
{ "topic": "example-topic", "type": "one", "q": "…", "options": ["…", "…", "…", "…"], "answer": [2], "solution": "…" }
```

Never copy exam questions or present a question as one.

### 3. Check it

```bash
npm run check:content
npm test
npm run build
```

Then open the page on a narrow and a wide screen, and follow links to it from its subject page. The address, search, sidebar, study time, sitemap, and prerendered page are generated, so they need no edits. Commit the regenerated `catalog.json`.

## Topic fields

The types are in `src/lib/content/types.ts`.

| Field | Required | Content |
| --- | :---: | --- |
| `slug`, `title`, `summary` | Yes | Identity and one-sentence definition |
| `section` | Yes | A value from `SECTION_IDS` |
| `level` | Yes | `beginner`, `intermediate`, `advanced`, or `research` |
| `prereqs`, `related` | Yes | Arrays of slugs, which may be empty. An unknown slug fails the content check. |
| `next` | No | Slug of the next topic |
| `tags` | Yes | Array of keywords |
| `what`, `why`, `mental` | Yes | Definition, rationale, and mental model |
| `points` | Yes | How it works, as a list |
| `steps` | Yes | The process in order, shown and read aloud as a flow diagram |
| `code` | No | `{ lang, title?, code }` |
| `implementation` | No | How real systems implement it |
| `complexity` | No | `{ time?, space?, tradeoffs }` |
| `usage`, `mistakes` | Yes | Lists of real uses and common mistakes |
| `interview` | Yes | List of `{ q, a, level, followUp? }` |
| `viz` | No | A simulation ID |
| `extra` | No | Extra content blocks |

`extra` accepts these block types: `p`, `h3`, `ul`, `ol`, `table`, `code`, `callout`, `viz`, and `flow`. A callout's `kind` is `note`, `tip`, `warning`, or `interview`.

## The content check

`npm run check:content` runs first in every build. It lists all problems and stops the build when a lesson, question, or link breaks a rule:

- a slug that is repeated, badly formed, or the same as a section ID
- an empty `title`, `summary`, `what`, `why`, or `mental`
- fewer than 3 `points`, 3 `steps`, or 2 `interview` questions
- a link to a lesson, subject, or simulation that does not exist
- a question whose answer is not one of its options
- a subject that has no lessons or is not in exactly one group

It measures structure, not accuracy. Someone still has to read the lesson.

## Add a section

1. Check that its ID is in `SECTION_IDS` in `src/lib/content/types.ts`.
2. Add its `id`, `title`, `short`, and `blurb` to `src/data/content/sections.json`.
3. Add the ID to a group in `src/data/content/section-groups.json`, or create a group with a title, icon, and blurb. Icon names are listed in `src/app/components/ui/icon.ts`.
4. Create `src/data/content/subjects/<id>.json` with `lessons`, `questions`, and `links`.

Routes, the road map, the sidebar, study times, and prerendered pages follow from these files. Hindi and Spanish subject names are in `src/lib/i18n/hi.ts` and `es.ts`; without one, the English name is shown.

## Visualisations

Simulations are in `src/app/components/viz/`: `network-labs.ts`, `os-labs.ts`, `systems-labs.ts`, and `dsa-labs.ts`. `src/lib/sim.ts` provides play, pause, step, reset, and speed state, and `sim-shell.ts` provides the controls.

### Use one on a page

Set `viz` in the lesson, or add a block to `extra`:

```json
{ "type": "viz", "id": "cpu-scheduler" }
```

`viz` adds a separate lab section, while the block appears with the other `extra` content. The lab section is left out when `extra` already shows the same simulation.

### Register a new one

1. Write the component in the matching `*-labs.ts` file.
2. Add its ID to `VIZ_IDS` in `src/lib/viz-ids.ts`.
3. In `src/app/components/viz/registry.ts`, import the component, add it to `imports`, and add an `@case` for the ID.
4. Use the ID in a lesson.

The content check rejects an ID that is missing from `VIZ_IDS`. An ID missing from the registry leaves an empty lab.
