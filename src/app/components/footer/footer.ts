import { Component, inject } from "@angular/core";
import { RouterLink } from "@angular/router";
import { PrivacyPreferences } from "@/app/services/privacy-preferences";
import { Icon } from "@/app/components/ui/icon";
import { I18n, LANGUAGE_OPTIONS } from "@/lib/i18n";

@Component({
  selector: "cs-footer",
  imports: [RouterLink, Icon],
  templateUrl: "./footer.html",
  styleUrl: "./footer.css",
})
export class Footer {
  readonly text = inject(I18n).text;
  readonly privacy = inject(PrivacyPreferences);
  readonly i18n = inject(I18n);
  readonly languages = LANGUAGE_OPTIONS;
  readonly year = new Date().getFullYear();
}
