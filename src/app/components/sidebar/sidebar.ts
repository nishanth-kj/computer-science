import { Component, computed, effect, inject, output, signal, untracked } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { NavigationEnd, Router, RouterLink } from "@angular/router";
import { CATALOG, SECTION_BY_ID, SECTION_GROUPS, getTopic, topicHref } from "@/lib/content";
import { filter, map, startWith } from "rxjs";
import { Icon } from "@/app/components/ui/icon";
import { I18n } from "@/lib/i18n";

@Component({
  selector: "cs-sidebar",
  imports: [RouterLink, Icon],
  templateUrl: "./sidebar.html",
  styleUrl: "./sidebar.css",
})
export class Sidebar {
  readonly text = inject(I18n).text;
  readonly subject = inject(I18n).subject;
  readonly topicHref = topicHref;
  readonly navigated = output<void>();
  readonly q = signal("");
  readonly open = signal<Record<string, boolean>>({});
  private readonly router = inject(Router);
  readonly current = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      startWith(null),
      map(() => {
        const parts = this.router.url.split("?")[0].split("#")[0].split("/").filter(Boolean);
        return parts.at(-1) ?? "";
      }),
    ),
    { initialValue: "" },
  );

  readonly groups = computed(() => {
    const q = this.q().toLowerCase();
    const open = this.open();
    return SECTION_GROUPS.map((group) => {
      const blocks = group.sections
        .map((id) => {
          const section = SECTION_BY_ID[id];
          const topics = CATALOG.filter(
            (t) => t.section === id && (!q || t.title.toLowerCase().includes(q) || t.slug.toLowerCase().includes(q)),
          );
          const label = group.sections.length === 1 ? group.title : section.short;
          const groupHit = !q || group.title.toLowerCase().includes(q) || section.title.toLowerCase().includes(q) || topics.length > 0;
          if (q && !topics.length && !groupHit) return null;
          return {
            id,
            label,
            topics,
            count: q ? topics.length : CATALOG.filter((t) => t.section === id).length,
            open: q ? true : Boolean(open[id]),
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);
      return { id: group.id, title: group.title, showTitle: group.sections.length > 1, blocks };
    }).filter((g) => g.blocks.length);
  });

  constructor() {
    // Reveal the section being read; the reader decides about the others.
    effect(() => {
      const slug = this.current();
      const section = slug in SECTION_BY_ID ? slug : getTopic(slug)?.section;
      if (section) untracked(() => this.open.update((o) => ({ ...o, [section]: true })));
    });
  }

  toggle(id: string) {
    this.open.update((o) => ({ ...o, [id]: !o[id] }));
  }
}

export { Sidebar as DocsSidebar };
