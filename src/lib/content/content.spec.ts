import { CATALOG, SECTION_GROUPS, getSectionTopics, getTopic, groupHref, neighbors, searchTopics, studyMinutes, topicHref } from "./index";
import { lessonQuestions } from "./quiz";
import { loadSubject } from "./subjects";

describe("catalog", () => {
  it("builds the address of a lesson and a subject", () => {
    expect(topicHref("tcp")).toBe("/networks/tcp");
    expect(topicHref("variables")).toBe("/programming/fundamentals/variables");
    expect(topicHref("os")).toBe("/os");
    expect(topicHref("no-such-lesson")).toBe("/");
  });

  it("gives every lesson its own address", () => {
    const addresses = CATALOG.map(({ slug }) => topicHref(slug));
    expect(new Set(addresses).size).toBe(addresses.length);
  });

  it("links a group of one subject straight to the subject", () => {
    for (const group of SECTION_GROUPS) {
      expect(groupHref(group)).toBe(group.sections.length > 1 ? `/${group.id}` : topicHref(group.sections[0]));
    }
  });

  it("finds the lessons before and after", () => {
    const [first, second] = getSectionTopics("os");
    expect(neighbors(first)).toEqual({ previous: undefined, next: second });
    expect(neighbors(second).previous).toBe(first);
  });

  it("puts an exact title first in search results", () => {
    expect(searchTopics("tcp")[0].slug).toBe("tcp");
    expect(searchTopics("  ")).toEqual([]);
  });

  it("estimates a study time for every lesson", () => {
    expect(CATALOG.filter((lesson) => studyMinutes([lesson]) <= 0)).toEqual([]);
  });
});

describe("loadSubject", () => {
  it("fills in the lesson bodies", async () => {
    expect(getTopic("b-trees")?.points).toEqual([]);
    await loadSubject("dbms");
    expect(getTopic("b-trees")?.points.length).toBeGreaterThan(2);
  });

  it("asks recall questions with one correct option", async () => {
    const subject = await loadSubject("networks");
    const topic = getTopic("dns")!;
    const [question] = lessonQuestions(topic, subject);
    expect(question.type).toBe("one");
    expect(new Set(question.options).size).toBe(question.options!.length);
    expect(question.answer.length).toBe(1);
  });
});
