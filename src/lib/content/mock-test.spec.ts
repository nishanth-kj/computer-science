import { TEST_MARKS, TEST_PARTS, TEST_QUESTIONS, drawTest, marksFor, type TestItem } from "./mock-test";
import { NO_ANSWER } from "./quiz";
import type { Question, SectionId } from "./types";

const base = { q: "?", solution: "Because." };
const one: Question = { ...base, type: "one", options: ["a", "b", "c", "d"], answer: [1] } as Question;
const many: Question = { ...base, type: "many", options: ["a", "b", "c", "d"], answer: [0, 2] } as Question;
const number: Question = { ...base, type: "number", answer: [2, 2.5] } as Question;
const item = (question: Question, marks: 1 | 2): TestItem => ({ question, marks, section: "os" });

describe("full-length test", () => {
  it("draws 65 different questions worth 100 marks", () => {
    const bank: Partial<Record<SectionId, Question[]>> = {};
    for (const id of TEST_PARTS.flatMap(({ sections }) => sections)) {
      bank[id] = Array.from({ length: 20 }, (_, i) => ({ ...one, q: `${id} ${i}`, solution: "x".repeat(i + 1) }));
    }
    const test = drawTest(bank);
    expect(TEST_QUESTIONS).toBe(65);
    expect(TEST_MARKS).toBe(100);
    expect(new Set(test.map(({ question }) => question.q)).size).toBe(65);
    expect(test.reduce((sum, { marks }) => sum + marks, 0)).toBe(100);
  });

  it("takes away a third only for a wrong single choice", () => {
    expect(marksFor(item(one, 2), { picked: [1], typed: "" })).toBe(2);
    expect(marksFor(item(one, 2), { picked: [0], typed: "" })).toBeCloseTo(-2 / 3);
    expect(marksFor(item(one, 1), NO_ANSWER)).toBe(0);
    expect(marksFor(item(many, 2), { picked: [0], typed: "" })).toBe(0);
    expect(marksFor(item(many, 2), { picked: [2, 0], typed: "" })).toBe(2);
    expect(marksFor(item(number, 1), { picked: [], typed: "2.2" })).toBe(1);
    expect(marksFor(item(number, 1), { picked: [], typed: "3" })).toBe(0);
  });
});
