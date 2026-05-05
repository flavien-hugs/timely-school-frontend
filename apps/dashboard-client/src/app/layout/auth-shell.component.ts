import { Component, Input } from "@angular/core";
import { RouterLink } from "@angular/router";

@Component({
  selector: "timely-auth-shell",
  standalone: true,
  imports: [RouterLink],
  templateUrl: "./auth-shell.component.html"
})
export class AuthShellComponent {
  @Input() eyebrow = "";
  @Input() title = "";
  @Input() description = "";
  @Input() icon = "lock";
}
