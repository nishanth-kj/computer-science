import { Component, HostListener, inject } from "@angular/core";
import { RouterLink } from "@angular/router";
import { ThemeService } from "@/lib/theme";
import { Breadcrumb } from "@/app/components/breadcrumb/breadcrumb";
import { Icon } from "@/app/components/ui/icon";
import { SearchDialog } from "@/app/components/search/search";
import { SearchState } from "@/app/components/search/search-state";
import { SidebarState } from "@/app/components/sidebar/sidebar-state";
import { I18n } from "@/lib/i18n";

@Component({
  selector: "cs-navbar, cs-header",
  imports: [RouterLink, Breadcrumb, Icon, SearchDialog],
  templateUrl: "./navbar.html",
  styleUrl: "./navbar.css",
})
export class Navbar {
  readonly text = inject(I18n).text;
  readonly theme = inject(ThemeService);
  readonly sidebar = inject(SidebarState);
  readonly search = inject(SearchState).open;

  @HostListener("window:keydown", ["$event"])
  onKey(e: KeyboardEvent) {
    const t = e.target as HTMLElement | null;
    const typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      this.search.set(true);
    } else if (!typing && e.key === "/" && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      this.search.set(true);
    } else if (!typing && e.key === "[") {
      e.preventDefault();
      this.sidebar.toggle();
    } else if (e.key === "Escape") {
      this.search.set(false);
      this.sidebar.hideOverlay();
    }
  }
}

export { Navbar as AppHeader };
