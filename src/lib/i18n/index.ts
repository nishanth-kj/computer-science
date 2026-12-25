import { Injectable, signal } from "@angular/core";
import { en, type TextKey, type Texts } from "./en";
import { es, esSubjects } from "./es";
import { hi, hiSubjects } from "./hi";

type Language = { name: string; texts: Texts; subjects: Record<string, string> };

/** To add a language, copy en.ts, translate the values, and list it here. */
const LANGUAGES = {
  en: { name: "English", texts: en, subjects: {} },
  hi: { name: "हिन्दी", texts: hi, subjects: hiSubjects },
  es: { name: "Español", texts: es, subjects: esSubjects },
} satisfies Record<string, Language>;

export type LanguageCode = keyof typeof LANGUAGES;
export type { TextKey };

export const LANGUAGE_OPTIONS = Object.entries(LANGUAGES).map(([code, { name }]) => ({ code, name }));

const KEY = "cs-language";

function isLanguage(code: string | null): code is LanguageCode {
  return code !== null && Object.hasOwn(LANGUAGES, code);
}

function saved(): LanguageCode {
  try {
    const code = localStorage.getItem(KEY);
    return isLanguage(code) ? code : "en";
  } catch {
    return "en";
  }
}

@Injectable({ providedIn: "root" })
export class I18n {
  private readonly code = signal<LanguageCode>(saved());
  readonly language = this.code.asReadonly();

  constructor() {
    document.documentElement.lang = this.code();
  }

  use(code: string) {
    if (!isLanguage(code)) return;
    this.code.set(code);
    document.documentElement.lang = code;
    try {
      localStorage.setItem(KEY, code);
    } catch {
      /* The choice lasts until the page is closed. */
    }
  }

  /** Interface text, with {name} placeholders filled from `values`. */
  readonly text = (key: TextKey, values: Record<string, string | number> = {}): string =>
    LANGUAGES[this.code()].texts[key].replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? ""));

  /** Study time in minutes, or in hours once it is long. */
  readonly duration = (minutes: number): string =>
    minutes < 90 ? this.text("time.minutes", { n: minutes }) : this.text("time.hours", { n: Math.round(minutes / 60) });

  /** A subject's title or description. Anything without a translation stays in English. */
  readonly subject = (english: string): string => {
    const subjects: Record<string, string> = LANGUAGES[this.code()].subjects;
    return subjects[english] ?? english;
  };
}
