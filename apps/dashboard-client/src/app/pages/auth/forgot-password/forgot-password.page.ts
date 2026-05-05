import { Component, inject, signal, computed } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { firstValueFrom } from "rxjs";

import { TimelyApiService } from "@timely/api-client";
import { AuthShellComponent } from "../../../layout/auth-shell.component";
import { ToastService } from "../../../shared/services";

@Component({
  selector: "timely-forgot-password-page",
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    AuthShellComponent
  ],
  templateUrl: "./forgot-password.page.html"
})
export class ForgotPasswordPageComponent {
  private readonly api = inject(TimelyApiService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly loading = signal(false);
  readonly devToken = signal<string | null>(null);
  readonly contactMode = signal<"email" | "phone">("email");

  readonly form = this.fb.nonNullable.group({
    email: ["", [Validators.required, Validators.email]],
    phone: ["", []]
  });

  isEmailMode = computed(() => this.contactMode() === "email");
  isPhoneMode = computed(() => this.contactMode() === "phone");

  changeContactMode(mode: "email" | "phone"): void {
    this.contactMode.set(mode);
    // Met à jour les validations selon le mode
    const emailControl = this.form.get("email");
    const phoneControl = this.form.get("phone");

    if (mode === "email") {
      emailControl?.setValidators([Validators.required, Validators.email]);
      phoneControl?.clearValidators();
    } else {
      phoneControl?.setValidators([
        Validators.required,
        Validators.pattern(/^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/)
      ]);
      emailControl?.clearValidators();
    }

    emailControl?.updateValueAndValidity();
    phoneControl?.updateValueAndValidity();
  }

  async submit(): Promise<void> {
    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    try {
      const rawValue = this.form.getRawValue();
      const payload = {
        email: this.isEmailMode() ? rawValue.email : undefined,
        phone: this.isPhoneMode() ? rawValue.phone : undefined
      };

      const response = await firstValueFrom(this.api.forgotPassword(payload));
      this.devToken.set(response.dev_token);
      this.toast.info(response.message);

      const redirectParams: any = { token: response.dev_token ?? undefined };
      if (this.isEmailMode()) {
        redirectParams.email = rawValue.email;
      } else {
        redirectParams.phone = rawValue.phone;
      }

      await this.router.navigate(["/auth/reset-password"], { queryParams: redirectParams });
    } catch (error) {
      this.toast.error(error instanceof Error ? error.message : "Demande impossible.");
    } finally {
      this.loading.set(false);
    }
  }
}

