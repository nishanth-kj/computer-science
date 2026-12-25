import { isAnswered, isCorrect, type Answer } from "./quiz";
import type { Question, SectionId } from "./types";

/** How many questions each part of a full-length test has. */
export const TEST_PARTS: { sections: SectionId[]; count: number }[] = [
  { sections: ["aptitude"], count: 10 },
  { sections: ["discrete-math", "engineering-math"], count: 9 },
  { sections: ["digital-logic"], count: 4 },
  { sections: ["architecture"], count: 6 },
  { sections: ["dsa", "fundamentals"], count: 11 },
  { sections: ["theory"], count: 6 },
  { sections: ["compilers"], count: 4 },
  { sections: ["os"], count: 6 },
  { sections: ["dbms"], count: 5 },
  { sections: ["networks"], count: 4 },
];
export const TEST_QUESTIONS = TEST_PARTS.reduce((sum, { count }) => sum + count, 0);
export const TEST_HOURS = 3;
/** The questions with the longest solutions are worth 2 marks, the others 1. */
const TWO_MARK_QUESTIONS = 35;
export const TEST_MARKS = TEST_QUESTIONS + TWO_MARK_QUESTIONS;

export type TestItem = { question: Question; section: SectionId; marks: 1 | 2 };

function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Draws a new test. Questions stay grouped by subject, the 1-mark ones first. */
export function drawTest(questions: Partial<Record<SectionId, Question[]>>, random = Math.random): TestItem[] {
  const drawn = TEST_PARTS.flatMap(({ sections, count }) =>
    shuffled(
      sections.flatMap((section) => (questions[section] ?? []).map((question) => ({ question, section }))),
      random,
    )
      .slice(0, count)
      .map((item) => ({ ...item, part: sections[0] })),
  );
  const long = new Set([...drawn].sort((a, b) => b.question.solution.length - a.question.solution.length).slice(0, TWO_MARK_QUESTIONS));
  const parts = TEST_PARTS.map(({ sections }) => sections[0]);
  return drawn
    .map((item) => ({ item, marks: long.has(item) ? (2 as const) : (1 as const) }))
    .sort((a, b) => parts.indexOf(a.item.part) - parts.indexOf(b.item.part) || a.marks - b.marks)
    .map(({ item: { question, section }, marks }) => ({ question, section, marks }));
}

export type Result = "right" | "wrong" | "skipped";

export function resultOf({ question }: TestItem, answer: Answer): Result {
  if (!isAnswered(answer)) return "skipped";
  return isCorrect(question, answer) ? "right" : "wrong";
}

/** Marks earned. Only a wrong single choice loses marks, because it can be guessed. */
export function marksFor(item: TestItem, answer: Answer): number {
  const result = resultOf(item, answer);
  if (result === "right") return item.marks;
  return result === "wrong" && item.question.type === "one" ? -item.marks / 3 : 0;
}
