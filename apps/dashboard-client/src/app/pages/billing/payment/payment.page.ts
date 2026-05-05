import { Component, OnInit, inject, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { firstValueFrom } from "rxjs";

import { TimelyApiService } from "@timely/api-client";
import { AuthSessionStore } from "@timely/auth";
import type { Payment, SubscriptionDetails } from "@timely/models";
import { StatusBadgeComponent } from "@timely/ui";
import { formatDate, formatMoney } from "@timely/utils";
import { ToastService } from "../../../shared/services/toast.service";

@Component({
  selector: "timely-payment-page",
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, StatusBadgeComponent],
  templateUrl: "./payment.page.html"
})
export class PaymentPageComponent implements OnInit {
  private readonly api = inject(TimelyApiService);
  private readonly auth = inject(AuthSessionStore);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly paymentLoading = signal(false);
  readonly details = signal<SubscriptionDetails | null>(null);
  readonly submittedPayment = signal<Payment | null>(null);

  readonly paymentForm = this.fb.nonNullable.group({
    payment_method: ["mobile_money", [Validators.required]],
    provider_reference: ["", [Validators.required, Validators.minLength(3)]]
  });

  async ngOnInit(): Promise<void> {
    await this.load();
  }

  async load(): Promise<void> {
    this.loading.set(true);
    try {
      const details = await firstValueFrom(this.api.getSubscription());
      this.details.set(details);
      this.auth.updateSubscription(details.subscription);
    } catch (error) {
      this.toast.error(error instanceof Error ? error.message : "Chargement impossible.");
    } finally {
      this.loading.set(false);
    }
  }

  async submitPayment(): Promise<void> {
    if (this.paymentForm.invalid || this.paymentLoading()) {
      this.paymentForm.markAllAsTouched();
      return;
    }

    this.paymentLoading.set(true);
    try {
      const payment = await firstValueFrom(this.api.submitManualPayment(this.paymentForm.getRawValue()));
      this.submittedPayment.set(payment);
      this.toast.success(`Demande envoyée : ${formatMoney(payment.amount, payment.currency)}`);
      await this.load();
    } catch (error) {
      this.toast.error(error instanceof Error ? error.message : "Paiement impossible.");
    } finally {
      this.paymentLoading.set(false);
    }
  }

  currentAmount(): string {
    const details = this.details();
    if (!details) {
      return formatMoney(0);
    }

    const amount = details.subscription.billing_cycle === "YEARLY" ? details.plan.price_yearly : details.plan.price_monthly;
    return formatMoney(amount);
  }

  protected readonly formatDate = formatDate;
  protected readonly formatMoney = formatMoney;
}
