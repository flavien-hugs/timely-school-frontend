import { Component, inject } from "@angular/core";
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";

import { AuthSessionStore } from "@timely/auth";

@Component({
  selector: "timely-dashboard-shell",
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: "./dashboard-shell.component.html"
})
export class DashboardShellComponent {
  readonly auth = inject(AuthSessionStore);
  private readonly router = inject(Router);

  logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl("/auth/login");
  }
}
