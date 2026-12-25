import { Component, computed, inject, signal, type OnDestroy } from "@angular/core";
import { QuestionView } from "@/app/components/question/question";
import { Icon } from "@/app/components/ui/icon";
import { SECTION_BY_ID } from "@/lib/content";
import { TEST_HOURS, TEST_MARKS, TEST_PARTS, TEST_QUESTIONS, drawTest, marksFor, resultOf, type TestItem } from "@/lib/content/mock-test";
import { NO_ANSWER, isAnswered, type Answer } from "@/lib/content/quiz";
import { loadSubject } from "@/lib/content/subjects";
import type { SectionId } from "@/lib/content/types";
import { I18n } from "@/lib/i18n";

const SECONDS = TEST_HOURS * 60 * 60;

/** A timed full-length test over the core subjects. */
@Component({
  selector: "cs-test-page",
  imports: [Icon, QuestionView],
  templateUrl: "./test.html",
  styleUrl: "./test.css",
  host: { "(window:beforeunload)": "warn($event)" },
})
export class TestPage implements OnDestroy {
  private readonly i18n = inject(I18n);
  readonly text = this.i18n.text;
  readonly subject = this.i18n.subject;
  readonly size = { n: TEST_QUESTIONS, marks: TEST_MARKS, hours: TEST_HOURS };

  readonly stage = signal<"intro" | "loading" | "running" | "done">("intro");
  readonly items = signal<TestItem[]>([]);
  readonly answers = signal<Answer[]>([]);
  readonly at = signal(0);
  readonly left = signal(SECONDS);
  private timer: ReturnType<typeof setInterval> | undefined;

  readonly item = computed(() => this.items()[this.at()]);
  readonly answer = computed(() => this.answers()[this.at()]);
  readonly answered = computed(() => this.answers().filter(isAnswered).length);
  readonly clock = computed(() => {
    const left = this.left();
    return [left / 3600, (left / 60) % 60, left % 60].map((part) => String(Math.floor(part)).padStart(2, "0")).join(":");
  });

  readonly review = computed(() =>
    this.items().map((item, i) => ({ ...item, answer: this.answers()[i], result: resultOf(item, this.answers()[i]), earned: marksFor(item, this.answers()[i]) })),
  );
  readonly total = computed(() => this.summary(this.review()));
  readonly bySubject = computed(() => {
    const sections = [...new Set(this.items().map(({ section }) => section))];
    return sections.map((id) => ({ title: SECTION_BY_ID[id].title, ...this.summary(this.review().filter(({ section }) => section === id)) }));
  });

  async start() {
    this.stage.set("loading");
    const ids = TEST_PARTS.flatMap(({ sections }) => sections);
    try {
      const subjects = await Promise.all(ids.map(loadSubject));
      this.items.set(drawTest(Object.fromEntries(ids.map((id, i) => [id, subjects[i].questions])) as Partial<Record<SectionId, TestItem["question"][]>>));
    } catch {
      this.stage.set("intro");
      return;
    }
    this.answers.set(this.items().map(() => NO_ANSWER));
    this.at.set(0);
    this.stage.set("running");
    // Measured from a fixed end, because timers slow down in a background tab.
    const end = Date.now() + SECONDS * 1000;
    this.left.set(SECONDS);
    this.timer = setInterval(() => {
      this.left.set(Math.max(0, Math.round((end - Date.now()) / 1000)));
      if (this.left() === 0) this.finish();
    }, 1000);
  }

  setAnswer(answer: Answer) {
    this.answers.update((answers) => answers.map((old, i) => (i === this.at() ? answer : old)));
  }

  clear() {
    this.setAnswer(NO_ANSWER);
  }

  confirmFinish() {
    if (confirm(this.text("test.sure", { n: this.answered(), total: this.items().length }))) this.finish();
  }

  finish() {
    clearInterval(this.timer);
    this.stage.set("done");
  }

  warn(event: BeforeUnloadEvent) {
    if (this.stage() === "running") event.preventDefault();
  }

  ngOnDestroy() {
    clearInterval(this.timer);
  }

  sectionTitle(id: SectionId) {
    return SECTION_BY_ID[id].title;
  }

  isAnswered(i: number) {
    return isAnswered(this.answers()[i]);
  }

  private summary(items: { result: string; earned: number; marks: number }[]) {
    const count = (result: string) => items.filter((item) => item.result === result).length;
    const sum = items.reduce((total, { earned }) => total + earned, 0);
    return { score: Math.round(sum * 100) / 100, marks: items.reduce((total, { marks }) => total + marks, 0), right: count("right"), wrong: count("wrong"), skipped: count("skipped") };
  }
}
