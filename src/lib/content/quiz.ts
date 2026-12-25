import { getSectionTopics, getTopic } from "./index";
import type { InterviewQ, Question, Subject, Topic } from "./types";

const OPTIONS = 4;

/** What a reader has entered: positions of the chosen options, or a typed number. */
export type Answer = { picked: number[]; typed: string };
export const NO_ANSWER: Answer = { picked: [], typed: "" };

export function isAnswered({ picked, typed }: Answer) {
  return picked.length > 0 || typed.trim() !== "";
}

export function isCorrect(question: Question, answer: Answer): boolean {
  if (!isAnswered(answer)) return false;
  if (question.type === "number") {
    const value = Number(answer.typed.replace(",", "."));
    return value >= question.answer[0] && value <= question.answer[1];
  }
  return answer.picked.length === question.answer.length && question.answer.every((option) => answer.picked.includes(option));
}

/** The same text always gives the same number, so options keep their order between visits. */
function hash(text: string) {
  let value = 7;
  for (const char of text) value = (value * 31 + char.charCodeAt(0)) >>> 0;
  return value;
}

/** Long answers become their first sentence; the full answer is the explanation. */
function shorten(answer: string) {
  if (answer.length <= 140) return answer;
  return answer.match(/^.{20,180}?[.!?](?=\s|$)/)?.[0] ?? `${answer.slice(0, 130).trimEnd()}…`;
}

/** Turns a question and answer into a choice, using answers to other questions as the wrong options. */
function toChoice(topic: Topic, item: InterviewQ, others: string[]): Question | undefined {
  const correct = shorten(item.a);
  const opening = correct.split(/[\s,.]/)[0];
  const wrong = [...new Set(others)]
    // "Yes" and "No" answers would answer each other's questions.
    .filter((option) => option !== correct && !(/^(yes|no)$/i.test(opening) && /^(yes|no)\b/i.test(option)))
    .sort((a, b) => Math.abs(a.length - correct.length) - Math.abs(b.length - correct.length))
    .slice(0, OPTIONS - 1);
  if (wrong.length < 2) return undefined;
  const options = [...wrong];
  const place = hash(item.q) % (wrong.length + 1);
  options.splice(place, 0, correct);
  return { topic: topic.slug, type: "one", q: item.q, options, answer: [place], solution: item.a };
}

/** Questions for one lesson: recall first, then practice problems. */
export function lessonQuestions(topic: Topic, subject: Subject): Question[] {
  const others = getSectionTopics(topic.section)
    .filter((entry) => entry.slug !== topic.slug)
    .flatMap((entry) => getTopic(entry.slug)?.interview ?? [])
    .map((item) => shorten(item.a));
  const recall = topic.interview.map((item) => toChoice(topic, item, others)).filter((question) => question !== undefined);
  return [...recall, ...subject.questions.filter((question) => question.topic === topic.slug)];
}
