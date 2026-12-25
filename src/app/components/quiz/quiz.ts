import { Component, computed, inject, input, linkedSignal, output, signal } from "@angular/core";
import { Icon } from "@/app/components/ui/icon";
import type { Question } from "@/lib/content/types";
import { I18n } from "@/lib/i18n";

/** Asks questions one at a time and explains each answer. */
@Component({
  selector: "cs-quiz",
  imports: [Icon],
  templateUrl: "./quiz.html",
  styleUrl: "./quiz.css",
})
export class Quiz {
  readonly text = inject(I18n).text;
  readonly questions = input.required<Question[]>();
  readonly finished = output<void>();

  readonly at = linkedSignal({ source: this.questions, computation: () => 0 });
  readonly score = linkedSignal({ source: this.questions, computation: () => 0 });
  readonly picked = signal<number[]>([]);
  readonly typed = signal("");
  readonly checked = signal(false);

  /** Missing once every question is answered. */
  readonly question = computed((): Question | undefined => this.questions()[this.at()]);
  readonly ready = computed(() => (this.question()?.type === "number" ? this.typed().trim() !== "" : this.picked().length > 0));
  readonly correct = computed(() => {
    const question = this.question();
    if (!question) return false;
    if (question.type === "number") {
      const value = Number(this.typed().replace(",", "."));
      return value >= question.answer[0] && value <= question.answer[1];
    }
    const picked = this.picked();
    return picked.length === question.answer.length && question.answer.every((option) => picked.includes(option));
  });

  pick(option: number) {
    if (this.question()?.type === "many") {
      this.picked.update((picked) => (picked.includes(option) ? picked.filter((p) => p !== option) : [...picked, option]));
    } else {
      this.picked.set([option]);
      this.check();
    }
  }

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

  isAnswer(option: number) {
    const question = this.question();
    return question !== undefined && question.type !== "number" && question.answer.includes(option);
  }

  private clear() {
    this.picked.set([]);
    this.typed.set("");
    this.checked.set(false);
  }
}
