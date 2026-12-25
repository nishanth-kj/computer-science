import { Injectable, signal } from "@angular/core";

const KEY = "cs-sound";

/** Symbols that speech engines skip or misread. */
const SPOKEN: [RegExp, string][] = [
  [/→/g, " to "],
  [/≤/g, " is at most "],
  [/≥/g, " is at least "],
  [/≠/g, " is not equal to "],
  [/≈/g, " is about "],
  [/×/g, " times "],
  [/÷/g, " divided by "],
  [/²/g, " squared"],
  [/³/g, " cubed"],
  [/ⁿ/g, " to the n"],
  [/√/g, " square root of "],
  [/∧/g, " and "],
  [/∨/g, " or "],
  [/¬/g, " not "],
  [/⊕/g, " xor "],
  [/∪/g, " union "],
  [/∩/g, " intersection "],
  [/∈/g, " in "],
  [/−/g, " minus "],
];

function savedSound() {
  try {
    return localStorage.getItem(KEY) !== "0";
  } catch {
    return true;
  }
}

/** Reads text aloud with the voice built into the browser. */
@Injectable({ providedIn: "root" })
export class Narrator {
  readonly available = typeof speechSynthesis !== "undefined";
  private readonly wanted = signal(savedSound());
  readonly on = this.wanted.asReadonly();

  toggle() {
    this.wanted.update((on) => !on);
    try {
      localStorage.setItem(KEY, this.wanted() ? "1" : "0");
    } catch {
      /* The choice lasts until the page is closed. */
    }
  }

  /**
   * Speaks and then calls `done`. Some browsers have no voice installed and never report an end,
   * so `done` also runs after `time` when speech has not started. Returns a function that stops it.
   */
  say(text: string, rate: number, time: number, done: () => void): () => void {
    const words = SPOKEN.reduce((spoken, [symbol, word]) => spoken.replace(symbol, word), text);
    const utterance = new SpeechSynthesisUtterance(words);
    utterance.lang = "en-US";
    utterance.rate = rate;
    let timer = setTimeout(done, time);
    utterance.onstart = () => {
      clearTimeout(timer);
      timer = setTimeout(done, time * 4);
    };
    utterance.onend = () => {
      clearTimeout(timer);
      timer = setTimeout(done, 350);
    };
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
    return () => {
      utterance.onstart = utterance.onend = null;
      clearTimeout(timer);
      speechSynthesis.cancel();
    };
  }
}
