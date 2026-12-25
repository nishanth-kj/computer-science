import fs from "node:fs";
import path from "node:path";

export const CONTENT = "src/data/content";
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(CONTENT, file), "utf8"));

export const sectionGroups = readJson("section-groups.json");
export const sections = readJson("sections.json");
export const sectionById = Object.fromEntries(sections.map((section) => [section.id, section]));

const subjects = sections.map(({ id }) => readJson(`subjects/${id}.json`));
const programming = new Set(sectionGroups.find((group) => group.id === "programming").sections);

/** Every lesson, in reading order within its section. */
export function readLessons() {
  return subjects.flatMap((subject) => subject.lessons);
}

export function readQuestions() {
  return subjects.flatMap((subject) => subject.questions);
}

/** Further reading by lesson slug. */
export function readLinks() {
  return Object.assign({}, ...subjects.map((subject) => subject.links));
}

/** Results to remember, by section. */
export function readFormulas() {
  return Object.fromEntries(sections.map(({ id }, i) => [id, subjects[i].formulas ?? []]));
}

/** Study minutes by lesson slug, from the generated catalog. */
export function readMinutes() {
  return Object.fromEntries(readJson("catalog.json").lessons.map(({ slug, minutes }) => [slug, minutes]));
}

export function sectionPath(id) {
  return programming.has(id) ? `/programming/${id}` : `/${id}`;
}

export function lessonPath({ slug, section }) {
  return `${sectionPath(section)}/${slug}`;
}
