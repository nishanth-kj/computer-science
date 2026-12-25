import { Component, DestroyRef, afterRenderEffect, inject, input, signal } from "@angular/core";
import type { Subject, Topic } from "@/lib/content/types";
import { I18n } from "@/lib/i18n";

type Heading = { id: string; label: string };

@Component({
  selector: "cs-toc",
  template: `
    @if (items().length) {
      <nav [attr.aria-label]="text('lesson.toc')">
        <p class="mb-3 text-sm font-semibold">{{ text("lesson.toc") }}</p>
        <ul class="border-l border-border">
          @for (h of items(); track h.id) {
            <li>
              <a
                [href]="path() + '#' + h.id"
                class="-ml-px block border-l-2 py-1 pl-4 text-sm text-muted hover:text-fg"
                [class.border-link]="active() === h.id"
                [class.text-fg]="active() === h.id"
                [class.border-transparent]="active() !== h.id"
                (click)="go($event, h.id)"
                >{{ h.label }}</a
              >
            </li>
          }
        </ul>
      </nav>
    }
  `,
})
export class Toc {
  readonly text = inject(I18n).text;
  // The headings change with the lesson, and again when its questions and links arrive.
  readonly lesson = input.required<Topic>();
  readonly subject = input<Subject>();
  readonly items = signal<Heading[]>([]);
  readonly active = signal("");
  readonly path = signal("");
  private observer?: IntersectionObserver;

  constructor() {
    afterRenderEffect(() => {
      this.lesson();
      this.subject();
      this.text("lesson.toc"); // headings change with the language
      this.scan();
    });
    inject(DestroyRef).onDestroy(() => this.observer?.disconnect());
  }

  // The router owns the URL and the page scrolls inside a frame, so scroll by hand.
  go(event: Event, id: string) {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView();
    history.replaceState(history.state, "", `${this.path()}#${id}`);
    this.active.set(id);
  }

  private scan() {
    const headings = [...document.querySelectorAll<HTMLElement>("article h2[id]")];
    this.path.set(location.pathname);
    this.items.set(headings.map((el) => ({ id: el.id, label: el.textContent?.trim() || el.id })));
    this.active.set(headings[0]?.id ?? "");
    this.observer?.disconnect();
    this.observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible) this.active.set(visible.target.id);
      },
      { rootMargin: "0px 0px -70% 0px" },
    );
    headings.forEach((el) => this.observer!.observe(el));
  }
}
