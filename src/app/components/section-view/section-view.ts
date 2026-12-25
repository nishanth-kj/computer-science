import { Component, computed, inject, input, resource } from "@angular/core";
import { RouterLink } from "@angular/router";
import { AdSlot } from "@/app/components/ui/ad-slot/ad-slot";
import { Icon } from "@/app/components/ui/icon";
import { SECTION_BY_ID, getSectionTopics, studyMinutes, topicHref, type CatalogEntry } from "@/lib/content";
import { loadSubject } from "@/lib/content/subjects";
import type { SectionId } from "@/lib/content/types";
import { I18n } from "@/lib/i18n";

/** A subject as a course: total time, a start button, and its lessons in order. */
@Component({
  selector: "cs-section-view",
  imports: [AdSlot, RouterLink, Icon],
  templateUrl: "./section-view.html",
  styleUrl: "./section-view.css",
})
export class SectionView {
  private readonly i18n = inject(I18n);
  readonly text = this.i18n.text;
  readonly subject = this.i18n.subject;
  readonly topicHref = topicHref;
  readonly id = input.required<string>();
  readonly section = computed(() => SECTION_BY_ID[this.id() as SectionId]);
  readonly topics = computed(() => (this.section() ? getSectionTopics(this.id() as SectionId) : []));
  readonly time = computed(() => this.i18n.duration(studyMinutes(this.topics())));

  private readonly data = resource({ params: () => this.section()?.id, loader: ({ params }) => loadSubject(params) });
  readonly formulas = computed(() => (this.data.hasValue() ? (this.data.value().formulas ?? []) : []));

  timeOf(topic: CatalogEntry) {
    return this.i18n.duration(studyMinutes([topic]));
  }
}
