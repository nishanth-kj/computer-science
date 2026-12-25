import { Component, inject } from "@angular/core";
import { I18n } from "@/lib/i18n";

/** Decorative animation: a program runs, and data moves between the parts of a computer. */
@Component({
  selector: "cs-computer-scene",
  templateUrl: "./computer-scene.html",
  styleUrl: "./computer-scene.css",
})
export class ComputerScene {
  readonly text = inject(I18n).text;
  /** Widths of the lines typed on the screen. */
  readonly code = [92, 64, 116, 78, 104, 48];
}
