import { Location } from "@angular/common";
import { Injectable, inject, signal } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { NavigationEnd, Router } from "@angular/router";
import { filter, map } from "rxjs";

const KEY = "cs-atlas-sidebar";

function readInitial() {
  try {
    const stored = localStorage.getItem(KEY);
    if (stored === "1") return true;
    if (stored === "0") return false;
  } catch {
    /* ignore */
  }
  return typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches;
}

@Injectable({ providedIn: "root" })
export class SidebarState {
  readonly open = signal(readInitial());

  private readonly location = inject(Location);
  /** The landing page has no lesson list. */
  readonly available = toSignal(
    inject(Router).events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.hasLessons()),
    ),
    { initialValue: this.hasLessons() },
  );

  private hasLessons() {
    return !["", "/"].includes(this.location.path());
  }

  toggle() {
    this.set(!this.open());
  }

  show() {
    this.set(true);
  }

  hide() {
    this.set(false);
  }

  hideOverlay() {
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches) {
      this.hide();
    }
  }

  private set(next: boolean) {
    this.open.set(next);
    try {
      localStorage.setItem(KEY, next ? "1" : "0");
    } catch {
      /* ignore */
    }
  }
}
