import fs from "node:fs";
import { CONTENT, readLessons, readQuestions, sections } from "./content.mjs";

// The catalog is the small index the app starts with: every lesson without its body, plus study times and
// question counts. It is generated from the subject files, so a lesson is described in one place only.

// Estimated minutes: careful reading, one minute per recall question, three per practice problem.
const WORDS_PER_MINUTE = 130;
const RECALL_MINUTES = 1;
const PROBLEM_MINUTES = 3;

function countWords(value) {
  if (typeof value === "string") return value.split(/\s+/).filter(Boolean).length;
  if (Array.isArray(value)) return value.reduce((sum, item) => sum + countWords(item), 0);
  if (value && typeof value === "object") return countWords(Object.values(value));
  return 0;
}

const questions = readQuestions();
const problems = new Map();
for (const { topic } of questions) problems.set(topic, (problems.get(topic) ?? 0) + 1);

function studyMinutes({ slug, what, why, mental, points, steps, code, implementation, complexity, usage, mistakes, interview, extra }) {
  const reading = countWords([what, why, mental, points, steps, code?.code, implementation, complexity, usage, mistakes, interview, extra]) / WORDS_PER_MINUTE;
  // The narration covers the steps once more.
  const listening = countWords(steps) / WORDS_PER_MINUTE;
  return Math.ceil(reading + listening + interview.length * RECALL_MINUTES + (problems.get(slug) ?? 0) * PROBLEM_MINUTES);
}

const lessons = readLessons();
const sectionOf = new Map(lessons.map(({ slug, section }) => [slug, section]));
const catalog = {
  lessons: lessons.map((lesson) => {
    const { slug, section, title, summary, level } = lesson;
    return { slug, section, title, summary, level, minutes: studyMinutes(lesson) };
  }),
  questions: Object.fromEntries(sections.map(({ id }) => [id, questions.filter(({ topic }) => sectionOf.get(topic) === id).length])),
};

fs.writeFileSync(`${CONTENT}/catalog.json`, `${JSON.stringify(catalog, null, 1)}\n`);
const total = catalog.lessons.reduce((sum, { minutes }) => sum + minutes, 0);
console.log(`Catalog: ${lessons.length} lessons, ${questions.length} practice questions, about ${Math.round(total / 60)} hours`);
