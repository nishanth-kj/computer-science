import { Injectable, signal } from "@angular/core";
import { OPTIONAL_SERVICES_CONFIGURED, type ConsentChoice } from "@/app/site-config";

export const CONSENT_KEY = "cs-cookie-consent";

@Injectable({ providedIn: "root" })
export class PrivacyPreferences {
  readonly consent = signal<ConsentChoice | null>(readConsent());
  /** Set when the reader reopens the notice to change an earlier choice. */
  readonly reviewing = signal(false);

  choose(value: ConsentChoice) {
    try {
      localStorage.setItem(CONSENT_KEY, value);
    } catch {
      // Storage can be unavailable; the in-memory choice still applies for this visit.
    }
    const withdrawn = this.consent() === "accepted" && value === "declined";
    this.consent.set(value);
    this.reviewing.set(false);
    // Scripts that already loaded can only be removed by loading the page again.
    if (withdrawn && OPTIONAL_SERVICES_CONFIGURED) location.reload();
  }
}

function readConsent(): ConsentChoice | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === "accepted" || value === "declined" ? value : null;
  } catch {
    return null;
  }
}
