import { Injectable, signal } from "@angular/core";

/** Shared so any page can open the one search dialog that lives in the navbar. */
@Injectable({ providedIn: "root" })
export class SearchState {
  readonly open = signal(false);
}
