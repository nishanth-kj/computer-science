import { Injectable, signal } from "@angular/core";
import { toSpeech } from "./speech";

const KEY = "cs-sound";

/** Slightly slower than normal speech, because the listener is also reading the diagram. */
const PACE = 0.95;
const PAUSE_BETWEEN_STEPS = 500;

/** The most natural voices come first. Names differ between browsers and systems. */
const GOOD_VOICES = [/natural|neural/i, /premium|enhanced/i, /siri/i, /google us english/i, /google/i, /samantha|ava|allison|aria|jenny/i];
/** Old or novelty voices that are hard to listen to. */
const POOR_VOICES = /espeak|compact|albert|bad news|bahh|bells|boing|bubbles|cellos|fred|good news|jester|junior|kathy|organ|ralph|superstar|trinoids|whisper|wobble|zarvox/i;

/** Picks the most natural English voice, or nothing when the browser has no English voice. */
export function bestVoice<V extends Pick<SpeechSynthesisVoice, "name" | "lang">>(voices: readonly V[]): V | undefined {
  const score = ({ name, lang }: V) => {
    const rank = GOOD_VOICES.findIndex((pattern) => pattern.test(name));
    const quality = POOR_VOICES.test(name) ? -10 : rank < 0 ? 0 : (GOOD_VOICES.length - rank) * 10;
    return quality + (/^en[-_]US/i.test(lang) ? 5 : 0);
  };
  return voices.filter(({ lang }) => /^en\b|^en_/i.test(lang)).sort((a, b) => score(b) - score(a))[0];
}

function savedSound() {
  try {
    return localStorage.getItem(KEY) !== "0";
  } catch {
    return true;
  }
}

/** Reads text aloud with the best voice in the browser. */
@Injectable({ providedIn: "root" })
export class Narrator {
  readonly available = typeof speechSynthesis !== "undefined";
  private readonly wanted = signal(savedSound());
  readonly on = this.wanted.asReadonly();

  constructor() {
    // Browsers load their voices late. Asking once starts it, so they are ready when a lesson plays.
    if (this.available) speechSynthesis.getVoices();
  }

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
    const voice = bestVoice(speechSynthesis.getVoices());
    const utterance = new SpeechSynthesisUtterance(toSpeech(text));
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang ?? "en-US";
    utterance.rate = rate * PACE;
    let timer = setTimeout(done, time);
    utterance.onstart = () => {
      clearTimeout(timer);
      timer = setTimeout(done, time * 4);
    };
    utterance.onend = () => {
      clearTimeout(timer);
      timer = setTimeout(done, PAUSE_BETWEEN_STEPS);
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
