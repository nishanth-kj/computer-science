import { Component, input } from "@angular/core";
import { TopicView } from "@/app/components/topic-view/topic-view";

@Component({
  selector: "cs-lesson-page",
  imports: [TopicView],
  templateUrl: "./lesson.html",
  styleUrl: "./lesson.css",
})
export class LessonPage {
  readonly slug = input.required<string>();
}
