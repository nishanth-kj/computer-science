import { Component, input } from "@angular/core";
import { SectionView } from "@/app/components/section-view/section-view";

@Component({
  selector: "cs-subject-page",
  imports: [SectionView],
  templateUrl: "./subject.html",
  styleUrl: "./subject.css",
})
export class SubjectPage {
  readonly id = input.required<string>();
}
