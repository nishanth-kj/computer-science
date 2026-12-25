import { Component, inject, input, model, output } from "@angular/core";
import { Icon } from "@/app/components/ui/icon";
import type { Answer } from "@/lib/content/quiz";
import type { Question } from "@/lib/content/types";
import { I18n } from "@/lib/i18n";

/** One question with its options or number field. Shows the solution once it is checked. */
@Component({
  selector: "cs-question",
  imports: [Icon],
  templateUrl: "./question.html",
  styleUrl: "./question.css",
})
export class QuestionView {
  readonly text = inject(I18n).text;
  readonly question = input.required<Question>();
  readonly answer = model.required<Answer>();
  readonly checked = input(false);
  /** The reader picked the only option, or pressed Enter in the number field. */
  readonly decided = output<void>();

  pick(option: number) {
    const { picked } = this.answer();
    if (this.question().type === "many") {
      this.answer.set({ picked: picked.includes(option) ? picked.filter((p) => p !== option) : [...picked, option], typed: "" });
    } else {
      this.answer.set({ picked: [option], typed: "" });
      this.decided.emit();
    }
  }

  type(typed: string) {
    this.answer.set({ picked: [], typed });
  }

  isAnswer(option: number) {
    const question = this.question();
    return question.type !== "number" && question.answer.includes(option);
  }
}
