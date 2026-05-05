import { Component, inject, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";

import { AuthSessionStore } from "@timely/auth";
import { ToastService } from "../../../shared/services/toast.service";
import { AuthShellComponent } from "../../../layout/auth-shell.component";

@Component({
  selector: "timely-verify-otp-page",
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, AuthShellComponent],
  templateUrl: "./verify-otp.page.html"
})
export class VerifyOtpPageComponent {
  private readonly auth = inject(AuthSessionStore);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly loading = signal(false);
  readonly resendLoading = signal(false);
  readonly devCode = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    email: [this.route.snapshot.queryParamMap.get("email") ?? this.auth.user()?.email ?? "", [Validators.required, Validators.email]],
    code: ["", [Validators.required, Validators.minLength(6), Validators.maxLength(6), Validators.pattern(/^\d{6}$/)]]
  });

  async resendCode(): Promise<void> {
    if (this.form.controls.email.invalid || this.resendLoading()) {
      this.form.controls.email.markAsTouched();
      return;
    }

    this.resendLoading.set(true);
    try {
      const response = await this.auth.requestOtp(this.form.controls.email.value);
      this.devCode.set(response.dev_code);
      this.toast.success(response.message);
    } catch (error) {
      this.toast.error(error instanceof Error ? error.message : "Code impossible à renvoyer.");
    } finally {
      this.resendLoading.set(false);
    }
  }

  async submit(): Promise<void> {
    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    try {
      await this.auth.verifyOtp(this.form.getRawValue());
      await this.router.navigateByUrl("/subscription");
    } catch (error) {
      this.toast.error(error instanceof Error ? error.message : "Vérification impossible.");
    } finally {
      this.loading.set(false);
    }
  }
}
