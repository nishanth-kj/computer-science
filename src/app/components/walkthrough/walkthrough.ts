import { Component, computed, effect, inject, input, linkedSignal, output } from "@angular/core";
import { LucideDynamicIcon } from "@lucide/angular";
import { Icon } from "@/app/components/ui/icon";
import { I18n } from "@/lib/i18n";
import { Narrator } from "@/lib/narrator";
import { glyphFor } from "./glyph";

const SPEEDS = [1, 1.25, 1.5, 0.75] as const;

/** Boxes run left to right, then right to left, so every arrow joins two neighbors. */
const WIDE = 3;
const NARROW = 2;

/** Time to look at the picture and read the caption at an easy pace. */
const readingTime = (text: string) => 1800 + text.split(/\s+/).length * 260;

function place(index: number, columns: number) {
  const row = Math.floor(index / columns);
  const position = index % columns;
  const reversed = row % 2 === 1;
  return {
    row: row + 1,
    column: reversed ? columns - position : position + 1,
    from: position === 0 ? "above" : reversed ? "right" : "left",
  };
}

/** Plays the steps of a lesson as a narrated flow diagram with captions. */
@Component({
  selector: "cs-walkthrough",
  imports: [Icon, LucideDynamicIcon],
  templateUrl: "./walkthrough.html",
  styleUrl: "./walkthrough.css",
})
export class Walkthrough {
  readonly text = inject(I18n).text;
  readonly narrator = inject(Narrator);
  /** The lesson's title, shown in the first box. */
  readonly label = input.required<string>();
  /** One sentence spoken before the first step. */
  readonly intro = input.required<string>();
  readonly steps = input.required<string[]>();
  readonly autoplay = input(false);
  /** The last step has played. */
  readonly finished = output<void>();

  readonly scenes = computed(() =>
    [this.intro(), ...this.steps()].map((text, i) => ({
      text,
      title: i === 0 ? this.label() : text,
      icon: glyphFor(text, this.label()),
      time: readingTime(text),
      wide: place(i, WIDE),
      narrow: place(i, NARROW),
    })),
  );

  // Both return to the start when the lesson, and so the scenes, change.
  readonly at = linkedSignal({ source: this.scenes, computation: () => 0 });
  readonly playing = linkedSignal({ source: this.scenes, computation: () => this.autoplay() });
  readonly speed = linkedSignal<number>(() => SPEEDS[0]);

  readonly last = computed(() => this.scenes().length - 1);
  readonly duration = computed(() => (this.scenes()[this.at()]?.time ?? 0) / this.speed());

  constructor() {
    effect((onCleanup) => {
      if (!this.playing()) return;
      const at = this.at();
      const next = () => {
        if (at < this.last()) {
          this.at.set(at + 1);
        } else {
          this.playing.set(false);
          this.finished.emit();
        }
      };
      if (this.narrator.available && this.narrator.on()) {
        onCleanup(this.narrator.say(this.scenes()[at].text, this.speed(), this.duration(), next));
      } else {
        const timer = setTimeout(next, this.duration());
        onCleanup(() => clearTimeout(timer));
      }
    });
  }

  toggle() {
    if (!this.playing() && this.at() === this.last()) this.at.set(0);
    this.playing.update((on) => !on);
  }

  /** Jumps to a step. Playback carries on from there if it was running. */
  go(index: number) {
    this.at.set(Math.max(0, Math.min(index, this.last())));
  }

  changeSpeed() {
    this.speed.update((s) => SPEEDS[(SPEEDS.indexOf(s as (typeof SPEEDS)[number]) + 1) % SPEEDS.length]);
  }
}
