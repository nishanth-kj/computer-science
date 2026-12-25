import { Component, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router, RouterOutlet } from "@angular/router";
import { AppHeader } from "@/app/components/navbar/navbar";
import { TopicFrame } from "@/app/components/topic-frame/topic-frame";
import { CookieBanner } from "@/app/components/cookie-banner/cookie-banner";
import { AnalyticsService } from "@/app/services/analytics";
import { filter, map } from "rxjs";
import { I18n } from "@/lib/i18n";

@Component({
  selector: "cs-main-layout",
  imports: [RouterOutlet, AppHeader, TopicFrame, CookieBanner],
  templateUrl: "./main.html",
  styleUrl: "./main.css",
})
export class MainLayout {
  readonly text = inject(I18n).text;
  private readonly analytics = inject(AnalyticsService);
  private readonly router = inject(Router);
  readonly loading = toSignal(
    this.router.events.pipe(
      filter(
        (e) =>
          e instanceof NavigationStart ||
          e instanceof NavigationEnd ||
          e instanceof NavigationCancel ||
          e instanceof NavigationError,
      ),
      map((e) => e instanceof NavigationStart),
    ),
    { initialValue: false },
  );

  // A bare "#main" link resolves against <base href> and would leave the page.
  skipToContent(event: Event) {
    event.preventDefault();
    document.getElementById("main")?.focus();
  }
}
