import { Component, ElementRef, computed, inject, input } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { map } from "rxjs";
import { AdSlot } from "@/app/components/ui/ad-slot/ad-slot";
import { Badge } from "@/app/components/ui/badge";
import { Icon } from "@/app/components/ui/icon";
import { Table } from "@/app/components/ui/table/table";
import { Quiz } from "@/app/components/quiz/quiz";
import { Viz } from "@/app/components/viz/registry";
import { Walkthrough } from "@/app/components/walkthrough/walkthrough";
import { SECTION_BY_ID, getSectionTopics, getTopic, neighbors, studyMinutes, topicHref, type Topic } from "@/lib/content";
import { lessonQuestions } from "@/lib/content/quiz";
import type { Subject } from "@/lib/content/types";
import { I18n } from "@/lib/i18n";
import { hasViz } from "@/lib/viz-ids";
import { Callout } from "./callout";
import { CodeBlock } from "./code-block";
import { Pipeline } from "./pipeline";

@Component({
  selector: "cs-article",
  imports: [RouterLink, AdSlot, Badge, Callout, CodeBlock, Icon, Pipeline, Quiz, Table, Viz, Walkthrough],
  templateUrl: "./article.html",
  styleUrl: "./article.css",
})
export class DocArticle {
  private readonly i18n = inject(I18n);
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;
  readonly text = this.i18n.text;
  readonly topic = input.required<Topic>();
  /** Questions and links for the lesson. They arrive after the page is shown. */
  readonly subject = input<Subject>();

  /** Set while a reader plays a course from lesson to lesson. */
  readonly course = toSignal(inject(ActivatedRoute).queryParamMap.pipe(map((params) => params.has("play"))), { initialValue: false });
  readonly courseParams = { play: 1 };

  readonly around = computed(() => neighbors(this.topic()));
  readonly place = computed(() => {
    const lessons = getSectionTopics(this.topic().section);
    return { n: lessons.findIndex((lesson) => lesson.slug === this.topic().slug) + 1, total: lessons.length };
  });
  readonly time = computed(() => this.i18n.duration(studyMinutes([this.topic()])));
  readonly questions = computed(() => {
    const subject = this.subject();
    return subject ? lessonQuestions(this.topic(), subject) : [];
  });
  readonly links = computed(() => this.subject()?.links[this.topic().slug] ?? []);
  readonly vizId = computed(() => {
    const { viz: id, extra } = this.topic();
    // Some lessons already place their simulation inside "How it works".
    const placed = extra?.some((block) => block.type === "viz" && block.id === id);
    return hasViz(id) && !placed ? id : undefined;
  });
  readonly report = computed(() => `https://github.com/nishanth-kj/computer-science/issues/new?title=${encodeURIComponent(`Correction: ${this.topic().title}`)}`);
  readonly topicHref = topicHref;
  readonly hasViz = hasViz;

  titleOf(slug: string) {
    return getTopic(slug)?.title ?? SECTION_BY_ID[slug as keyof typeof SECTION_BY_ID]?.title ?? slug;
  }

  /** In a course, the questions follow the walkthrough without scrolling by hand. */
  afterWalkthrough() {
    if (this.course()) this.element.querySelector("#check-yourself")?.scrollIntoView({ behavior: "smooth" });
  }
}
