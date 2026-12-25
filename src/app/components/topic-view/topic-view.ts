import { Component, computed, inject, input, resource } from "@angular/core";
import { RouterLink } from "@angular/router";
import { getTopic } from "@/lib/content";
import { loadSubject } from "@/lib/content/subjects";
import { I18n } from "@/lib/i18n";
import { DocArticle } from "./article";
import { Toc } from "./toc";

@Component({
  selector: "cs-topic-view",
  imports: [RouterLink, DocArticle, Toc],
  templateUrl: "./topic-view.html",
  styleUrl: "./topic-view.css",
})
export class TopicView {
  readonly text = inject(I18n).text;
  readonly slug = input.required<string>();
  readonly subject = resource({
    params: () => getTopic(this.slug())?.section,
    loader: ({ params }) => loadSubject(params),
  });
  readonly loaded = computed(() => (this.subject.hasValue() ? this.subject.value() : undefined));
  readonly topic = computed(() => {
    this.loaded(); // The lesson body may arrive with its subject.
    return getTopic(this.slug());
  });
}
