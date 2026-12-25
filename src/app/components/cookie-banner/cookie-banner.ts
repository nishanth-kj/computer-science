import { Component, computed, inject } from "@angular/core";
import { RouterLink } from "@angular/router";
import { PrivacyPreferences } from "@/app/services/privacy-preferences";
import { I18n } from "@/lib/i18n";

@Component({
  selector: "cs-cookie-banner",
  imports: [RouterLink],
  templateUrl: "./cookie-banner.html",
  styleUrl: "./cookie-banner.css",
})
export class CookieBanner {
  readonly text = inject(I18n).text;
  readonly privacy = inject(PrivacyPreferences);
  readonly visible = computed(() => this.privacy.reviewing() || !this.privacy.consent());
}
