import { Component, computed, inject, input, resource } from "@angular/core";
import { RouterLink } from "@angular/router";
import { Quiz } from "@/app/components/quiz/quiz";
import { Icon } from "@/app/components/ui/icon";
import { QUESTION_COUNTS, SECTIONS, SECTION_BY_ID } from "@/lib/content";
import { loadSubject } from "@/lib/content/subjects";
import type { SectionId } from "@/lib/content/types";
import { I18n } from "@/lib/i18n";

/** Practice problems: a list of subjects, or every problem of one subject. */
@Component({
  selector: "cs-practice-page",
  imports: [RouterLink, Icon, Quiz],
  templateUrl: "./practice.html",
  styleUrl: "./practice.css",
})
export class PracticePage {
  private readonly i18n = inject(I18n);
  readonly text = this.i18n.text;
  readonly subject = this.i18n.subject;
  readonly id = input<SectionId>();
  readonly subjects = SECTIONS.filter(({ id }) => QUESTION_COUNTS[id]).map(({ id, title }) => ({ id, title, count: QUESTION_COUNTS[id]! }));
  readonly total = this.subjects.reduce((sum, { count }) => sum + count, 0);
  readonly title = computed(() => {
    const id = this.id();
    return id ? SECTION_BY_ID[id].title : undefined;
  });
  readonly data = resource({ params: () => this.id(), loader: ({ params }) => loadSubject(params) });
  readonly questions = computed(() => (this.data.hasValue() ? this.data.value().questions : []));
}
