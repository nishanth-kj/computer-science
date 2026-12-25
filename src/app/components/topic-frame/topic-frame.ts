import { Component, ElementRef, inject, viewChild } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { NavigationEnd, Router } from "@angular/router";
import { filter } from "rxjs";
import { Footer } from "@/app/components/footer/footer";
import { Sidebar } from "@/app/components/sidebar/sidebar";
import { Icon } from "@/app/components/ui/icon";
import { SidebarState } from "@/app/components/sidebar/sidebar-state";
import { I18n } from "@/lib/i18n";

@Component({
  selector: "cs-topic-frame",
  imports: [Footer, Sidebar, Icon],
  templateUrl: "./topic-frame.html",
  styleUrl: "./topic-frame.css",
})
export class TopicFrame {
  readonly text = inject(I18n).text;
  readonly sidebar = inject(SidebarState);
  private readonly content = viewChild.required<ElementRef<HTMLElement>>("content");

  constructor() {
    // The page scrolls inside this frame, so the router's window scrolling does not apply.
    inject(Router)
      .events.pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.content().nativeElement.scrollTo({ top: 0 }));
  }
}
