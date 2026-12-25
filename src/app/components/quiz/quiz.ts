import { Component, computed, inject, input, linkedSignal, output, signal } from "@angular/core";
import { QuestionView } from "@/app/components/question/question";
import { Icon } from "@/app/components/ui/icon";
import { NO_ANSWER, isAnswered, isCorrect } from "@/lib/content/quiz";
import type { Question } from "@/lib/content/types";
import { I18n } from "@/lib/i18n";

/** Asks questions one at a time and explains each answer. */
@Component({
  selector: "cs-quiz",
  imports: [Icon, QuestionView],
  templateUrl: "./quiz.html",
  styleUrl: "./quiz.css",
})
export class Quiz {
  readonly text = inject(I18n).text;
  readonly questions = input.required<Question[]>();
  readonly finished = output<void>();

  readonly at = linkedSignal({ source: this.questions, computation: () => 0 });
  readonly score = linkedSignal({ source: this.questions, computation: () => 0 });
  readonly answer = signal(NO_ANSWER);
  readonly checked = signal(false);

  /** Missing once every question is answered. */
  readonly question = computed((): Question | undefined => this.questions()[this.at()]);
  readonly ready = computed(() => isAnswered(this.answer()));
  readonly correct = computed(() => {
    const question = this.question();
    return question !== undefined && isCorrect(question, this.answer());
  });

  check() {
    if (!this.ready() || this.checked()) return;
    this.checked.set(true);
    if (this.correct()) this.score.update((score) => score + 1);
  }

  next() {
    this.clear();
    this.at.update((at) => at + 1);
    if (!this.question()) this.finished.emit();
  }

  restart() {
    this.clear();
    this.score.set(0);
    this.at.set(0);
  }

  private clear() {
    this.answer.set(NO_ANSWER);
    this.checked.set(false);
  }
}
