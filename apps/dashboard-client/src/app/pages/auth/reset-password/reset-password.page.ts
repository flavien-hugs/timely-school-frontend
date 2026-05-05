import { Component, inject, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { firstValueFrom } from "rxjs";

import { TimelyApiService } from "@timely/api-client";
import { AuthShellComponent } from "../../../layout/auth-shell.component";
import { ToastService } from "../../../shared/services";

@Component({
  selector: "timely-reset-password-page",
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    AuthShellComponent
  ],
  templateUrl: "./reset-password.page.html"
})
export class ResetPasswordPageComponent {
  private readonly api = inject(TimelyApiService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly loading = signal(false);
  readonly hidePassword = signal(true);
  readonly hideConfirmPassword = signal(true);

  readonly form = this.fb.nonNullable.group({
    email: [this.route.snapshot.queryParamMap.get("email") ?? "", [Validators.required, Validators.email]],
    token: [this.route.snapshot.queryParamMap.get("token") ?? "", [Validators.required, Validators.minLength(6)]],
    new_password: ["", [Validators.required, Validators.minLength(8)]],
    confirm_password: ["", [Validators.required, Validators.minLength(8)]]
  });

  passwordsMismatch(): boolean {
    return this.form.controls.confirm_password.touched && this.form.controls.new_password.value !== this.form.controls.confirm_password.value;
  }

  togglePasswordVisibility(): void {
    this.hidePassword.update((hidden) => !hidden);
  }

  toggleConfirmPasswordVisibility(): void {
    this.hideConfirmPassword.update((hidden) => !hidden);
  }

  async submit(): Promise<void> {
    if (this.form.invalid || this.passwordsMismatch() || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }

    const { confirm_password: _, ...payload } = this.form.getRawValue();
    this.loading.set(true);
    try {
      const response = await firstValueFrom(this.api.resetPassword(payload));
      this.toast.success(response.message);
      await this.router.navigateByUrl("/auth/login");
    } catch (error) {
      this.toast.error(error instanceof Error ? error.message : "Réinitialisation impossible.");
    } finally {
      this.loading.set(false);
    }
  }
}
