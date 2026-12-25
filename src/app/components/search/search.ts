import { Component, effect, inject, input, output, signal } from "@angular/core";
import { Router } from "@angular/router";
import { SECTIONS, searchTopics, topicHref } from "@/lib/content";
import { I18n } from "@/lib/i18n";

@Component({
  selector: "cs-search",
  templateUrl: "./search.html",
  styleUrl: "./search.css",
})
export class SearchDialog {
  readonly text = inject(I18n).text;
  readonly subject = inject(I18n).subject;
  readonly open = input(false);
  readonly openChange = output<boolean>();
  readonly q = signal("");
  private readonly router = inject(Router);
  readonly featuredSections = SECTIONS.slice(0, 8);

  constructor() {
    effect(() => {
      if (!this.open()) this.q.set("");
    });
  }

  topics() {
    return searchTopics(this.q(), 12);
  }
  close() {
    this.openChange.emit(false);
  }
  go(to: string) {
    this.close();
    void this.router.navigateByUrl(to);
  }

  topicHref = topicHref;
}
