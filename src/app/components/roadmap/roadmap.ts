import { Component, computed, inject, input } from "@angular/core";
import { RouterLink } from "@angular/router";
import { Icon, type IconName } from "@/app/components/ui/icon";
import { SECTION_GROUPS, getSectionTopics, groupHref, studyMinutes, topicHref, type SectionGroup } from "@/lib/content";
import { I18n } from "@/lib/i18n";

/** Geometry of the road in pixels. Each stop is one bend. */
const STOP = 212;
const WIDTH = 96;
const BEND = 26;
const LAP_SECONDS = 36;

function roadPath(stops: number) {
  const middle = WIDTH / 2;
  let path = `M${middle} 0`;
  for (let i = 0; i < stops; i++) {
    const x = middle + (i % 2 ? BEND : -BEND);
    const top = i * STOP;
    path += `C${middle} ${top + STOP * 0.2} ${x} ${top + STOP * 0.25} ${x} ${top + STOP / 2}`;
    path += `S${middle} ${top + STOP * 0.8} ${middle} ${top + STOP}`;
  }
  return path;
}

/** The subjects of one stage in study order, as stops along an animated road. */
@Component({
  selector: "cs-roadmap",
  imports: [RouterLink, Icon],
  templateUrl: "./roadmap.html",
  styleUrl: "./roadmap.css",
})
export class Roadmap {
  private readonly i18n = inject(I18n);
  readonly text = this.i18n.text;
  readonly subject = this.i18n.subject;
  readonly lap = LAP_SECONDS;
  readonly width = WIDTH;
  readonly stage = input.required<SectionGroup["stage"]>();
  readonly groups = computed(() => SECTION_GROUPS.filter((group) => group.stage === this.stage()));
  readonly height = computed(() => STOP * this.groups().length);
  readonly path = computed(() => roadPath(this.groups().length));
  readonly stops = computed(() =>
    this.groups().map((group, i) => {
      const lessons = group.sections.flatMap((id) => getSectionTopics(id));
      return {
        ...group,
        number: SECTION_GROUPS.indexOf(group) + 1,
        icon: group.icon as IconName,
        href: groupHref(group),
        start: topicHref(lessons[0].slug),
        lessons: lessons.length,
        time: this.i18n.duration(studyMinutes(lessons)),
        /** The traveler reaches the stop in the middle of its bend. */
        delay: ((i + 0.5) / this.groups().length) * LAP_SECONDS,
      };
    }),
  );
}
