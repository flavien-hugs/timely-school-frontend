import { Component, inject, signal, computed } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";

import { AuthSessionStore } from "@timely/auth";
import { AuthShellComponent } from "../../../layout/auth-shell.component";
import { ToastService } from "../../../shared/services";

@Component({
  selector: "timely-login-page",
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    AuthShellComponent
  ],
  templateUrl: "./login.page.html"
})
export class LoginPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthSessionStore);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  readonly loading = signal(false);
  readonly hidePassword = signal(true);
  readonly contactMode = signal<"email" | "phone">("email");

  readonly form = this.fb.nonNullable.group({
    email: ["", [Validators.required, Validators.email]],
    phone: ["", []],
    password: ["", [Validators.required]]
  });

  isEmailMode = computed(() => this.contactMode() === "email");
  isPhoneMode = computed(() => this.contactMode() === "phone");

  togglePasswordVisibility(): void {
    this.hidePassword.update((hidden) => !hidden);
  }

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
        phone: this.isPhoneMode() ? rawValue.phone : undefined,
        password: rawValue.password
      };

      await this.auth.login(payload);
      await this.router.navigateByUrl(this.auth.landingUrl());
    } catch (error) {
      this.toast.error(error instanceof Error ? error.message : "Connexion impossible.");
    } finally {
      this.loading.set(false);
    }
  }
}
