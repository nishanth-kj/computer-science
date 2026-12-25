import { Component, computed, inject } from "@angular/core";
import { RouterLink } from "@angular/router";
import { ComputerScene } from "@/app/components/computer-scene/computer-scene";
import { Roadmap } from "@/app/components/roadmap/roadmap";
import { SearchState } from "@/app/components/search/search-state";
import { Icon } from "@/app/components/ui/icon";
import { SECTION_GROUPS, STATS, getSectionTopics, topicHref } from "@/lib/content";
import { I18n } from "@/lib/i18n";

@Component({
  selector: "cs-home",
  imports: [RouterLink, ComputerScene, Icon, Roadmap],
  templateUrl: "./home.html",
  styleUrl: "./home.css",
})
export class Home {
  private readonly i18n = inject(I18n);
  readonly text = this.i18n.text;
  readonly search = inject(SearchState);
  readonly facts = computed(() => ({ n: STATS.pages, hours: this.i18n.duration(STATS.minutes) }));
  readonly start = topicHref(getSectionTopics(SECTION_GROUPS[0].sections[0])[0].slug);
}
