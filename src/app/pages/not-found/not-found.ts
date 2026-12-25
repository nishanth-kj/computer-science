import { Component, inject } from "@angular/core";
import { RouterLink } from "@angular/router";
import { I18n } from "@/lib/i18n";

@Component({
  selector: "cs-not-found",
  imports: [RouterLink],
  templateUrl: "./not-found.html",
  styleUrl: "./not-found.css",
})
export class NotFound {
  readonly text = inject(I18n).text;
}
