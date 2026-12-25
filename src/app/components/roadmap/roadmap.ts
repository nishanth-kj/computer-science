import { Component, computed, inject } from "@angular/core";
import { RouterLink } from "@angular/router";
import { Icon, type IconName } from "@/app/components/ui/icon";
import { SECTION_GROUPS, getSectionTopics, groupHref, studyMinutes, topicHref } from "@/lib/content";
import { I18n } from "@/lib/i18n";

/** Geometry of the road in pixels. Each stop is one bend. */
const STOP = 184;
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

/** Every subject in study order, as stops along one animated road. */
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
  readonly height = STOP * SECTION_GROUPS.length;
  readonly path = roadPath(SECTION_GROUPS.length);
  readonly stops = computed(() =>
    SECTION_GROUPS.map((group, i) => {
      const lessons = group.sections.flatMap((id) => getSectionTopics(id));
      return {
        ...group,
        icon: group.icon as IconName,
        href: groupHref(group),
        start: topicHref(lessons[0].slug),
        lessons: lessons.length,
        time: this.i18n.duration(studyMinutes(lessons)),
        /** The traveler reaches the stop in the middle of its bend. */
        delay: ((i + 0.5) / SECTION_GROUPS.length) * LAP_SECONDS,
      };
    }),
  );
}
