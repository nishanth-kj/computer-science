import fs from "node:fs";
import { readFormulas, readLessons, readLinks, readQuestions, sectionGroups, sections } from "./content.mjs";

// Checks the subject files before anything is built. Every problem is listed, then the build stops.
const problems = [];
const report = (where, what) => problems.push(`${where}: ${what}`);

const lessons = readLessons();
const sectionIds = new Set(sections.map(({ id }) => id));
const slugs = new Set(lessons.map(({ slug }) => slug));
const vizIds = new Set([...fs.readFileSync("src/lib/viz-ids.ts", "utf8").matchAll(/"([a-z0-9-]+)"/g)].map((match) => match[1]));

const text = (value) => typeof value === "string" && value.trim().length > 0;
const atLeast = (list, count) => Array.isArray(list) && list.length >= count;

const seen = new Set();
for (const lesson of lessons) {
  const { slug } = lesson;
  if (!/^[a-z0-9-]+$/.test(slug)) report(slug, "the slug may use only lowercase letters, digits, and hyphens");
  if (seen.has(slug)) report(slug, "the slug is used twice");
  if (sectionIds.has(slug)) report(slug, "the slug is also a section id");
  seen.add(slug);
  if (!sectionIds.has(lesson.section)) report(slug, `unknown section "${lesson.section}"`);
  for (const field of ["title", "summary", "what", "why", "mental"]) if (!text(lesson[field])) report(slug, `"${field}" is empty`);
  if (!["beginner", "intermediate", "advanced", "research"].includes(lesson.level)) report(slug, `unknown level "${lesson.level}"`);
  if (!atLeast(lesson.points, 3)) report(slug, "needs at least 3 points");
  if (!atLeast(lesson.steps, 3)) report(slug, "needs at least 3 steps for its flow diagram");
  if (!atLeast(lesson.interview, 2)) report(slug, "needs at least 2 interview questions");
  for (const field of ["usage", "mistakes", "tags"]) if (!Array.isArray(lesson[field])) report(slug, `"${field}" must be a list`);
  for (const target of [...lesson.prereqs, ...lesson.related, ...(lesson.next ? [lesson.next] : [])]) {
    if (!slugs.has(target) && !sectionIds.has(target)) report(slug, `links to unknown lesson "${target}"`);
  }
  if (lesson.viz && !vizIds.has(lesson.viz)) report(slug, `unknown simulation "${lesson.viz}"`);
}

for (const question of readQuestions()) {
  const where = `question for ${question.topic} ("${String(question.q).slice(0, 40)}…")`;
  if (!slugs.has(question.topic)) report(where, "unknown lesson");
  if (!text(question.q) || !text(question.solution)) report(where, "needs a question and a solution");
  const { type, options, answer } = question;
  if (type === "number") {
    if (!(answer?.length === 2 && answer[0] <= answer[1])) report(where, "a number answer is [lowest, highest]");
  } else if (type === "one" || type === "many") {
    if (!atLeast(options, 3) || new Set(options).size !== options.length) report(where, "needs at least 3 different options");
    if (!atLeast(answer, 1) || answer.some((i) => options?.[i] === undefined)) report(where, "an answer is not an option");
    if (type === "one" && answer?.length !== 1) report(where, "needs exactly one answer");
  } else report(where, `unknown type "${type}"`);
}

for (const [slug, links] of Object.entries(readLinks())) {
  if (!slugs.has(slug)) report(`links for ${slug}`, "unknown lesson");
  for (const { title, site, url } of links) if (!text(title) || !text(site) || !/^https:\/\//.test(url)) report(`links for ${slug}`, "needs a title, a site, and an https address");
}

for (const [id, formulas] of Object.entries(readFormulas())) {
  if (new Set(formulas.map(({ title }) => title)).size !== formulas.length) report(id, "has two formulas with the same title");
  if (formulas.some((formula) => !text(formula.title) || !text(formula.text))) report(id, "a formula needs a title and a text");
}

for (const group of sectionGroups) if (!["core", "further"].includes(group.stage)) report(group.id, `unknown stage "${group.stage}"`);
const grouped = sectionGroups.flatMap((group) => group.sections);
for (const id of sectionIds) {
  if (grouped.filter((other) => other === id).length !== 1) report(id, "must be in exactly one section group");
  if (!lessons.some(({ section }) => section === id)) report(id, "has no lessons");
}

if (problems.length) {
  console.error(`Content check failed with ${problems.length} problem(s):\n${problems.map((problem) => `  - ${problem}`).join("\n")}`);
  process.exit(1);
}
console.log(`Content check passed: ${lessons.length} lessons in ${sectionIds.size} subjects.`);
