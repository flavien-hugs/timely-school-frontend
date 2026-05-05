import { Component, OnInit, inject, signal } from "@angular/core";
import { Router, RouterLink } from "@angular/router";
import { firstValueFrom } from "rxjs";

import { TimelyApiService } from "@timely/api-client";
import { AuthSessionStore } from "@timely/auth";
import type { BillingCycle, Plan, SubscriptionDetails } from "@timely/models";
import { StatusBadgeComponent } from "@timely/ui";
import { formatDate, formatMoney } from "@timely/utils";
import { ToastService } from "../../../shared/services/toast.service";

@Component({
  selector: "timely-subscription-page",
  standalone: true,
  imports: [RouterLink, StatusBadgeComponent],
  templateUrl: "./subscription.page.html",
})
export class SubscriptionPageComponent implements OnInit {
  private readonly api = inject(TimelyApiService);
  private readonly auth = inject(AuthSessionStore);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly selectingPlanId = signal<string | null>(null);
  readonly plans = signal<Plan[]>([]);
  readonly details = signal<SubscriptionDetails | null>(null);
  readonly billingCycle = signal<BillingCycle>("MONTHLY");

  async ngOnInit(): Promise<void> {
    await this.load();
  }

  async load(): Promise<void> {
    this.loading.set(true);
    try {
      const [plans, details] = await Promise.all([
        firstValueFrom(this.api.listPlans()),
        firstValueFrom(this.api.getSubscription())
      ]);
      this.plans.set(plans);
      this.details.set(details);
      this.billingCycle.set(details.subscription.billing_cycle);
      this.auth.updateSubscription(details.subscription);
    } catch (error) {
      this.toast.error(error instanceof Error ? error.message : "Chargement impossible.");
    } finally {
      this.loading.set(false);
    }
  }

  changeBilling(billingCycle: BillingCycle): void {
    this.billingCycle.set(billingCycle);
  }

  async selectPlan(planId: string): Promise<void> {
    if (this.selectingPlanId()) {
      return;
    }

    this.selectingPlanId.set(planId);
    try {
      const details = await firstValueFrom(this.api.selectPlan(planId, this.billingCycle()));
      this.details.set(details);
      this.auth.updateSubscription(details.subscription);
      await this.router.navigateByUrl("/payment");
    } catch (error) {
      this.toast.error(error instanceof Error ? error.message : "Sélection impossible.");
    } finally {
      this.selectingPlanId.set(null);
    }
  }

  priceFor(plan: Plan): string {
    return formatMoney(this.billingCycle() === "YEARLY" ? plan.price_yearly : plan.price_monthly);
  }

  protected readonly formatDate = formatDate;
  protected readonly formatMoney = formatMoney;
}
