import { Component, computed, inject, input } from "@angular/core";
import { RouterLink } from "@angular/router";
import { Icon } from "@/app/components/ui/icon";
import { SECTION_BY_ID, SECTION_GROUPS, getSectionTopics, studyMinutes, topicHref } from "@/lib/content";
import { I18n } from "@/lib/i18n";

/** The courses of a subject area, such as the four that make up Programming. */
@Component({
  selector: "cs-group-page",
  imports: [RouterLink, Icon],
  templateUrl: "./group.html",
  styleUrl: "./group.css",
})
export class GroupPage {
  private readonly i18n = inject(I18n);
  readonly text = this.i18n.text;
  readonly subject = this.i18n.subject;
  readonly topicHref = topicHref;
  readonly id = input.required<string>();
  readonly group = computed(() => SECTION_GROUPS.find((group) => group.id === this.id()));
  readonly courses = computed(() =>
    (this.group()?.sections ?? []).map((id) => {
      const lessons = getSectionTopics(id);
      return { ...SECTION_BY_ID[id], lessons, time: this.i18n.duration(studyMinutes(lessons)) };
    }),
  );
}
