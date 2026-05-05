import { Component, computed, input } from "@angular/core";

import { statusLabel } from "@timely/utils";

@Component({
  selector: "timely-status-badge",
  standalone: true,
  templateUrl: "./status-badge.component.html"
})
export class StatusBadgeComponent {
  readonly status = input.required<string>();
  readonly label = computed(() => statusLabel(this.status()));
  readonly classes = computed(() => {
    switch (this.status()) {
      case "TRIAL":
      case "ACTIVE":
      case "GRACE_PERIOD":
        return "bg-accent text-primary";
      case "PENDING_PAYMENT":
      case "PAST_DUE":
        return "bg-accent text-primary";
      default:
        return "bg-primary text-surface";
    }
  });
}
