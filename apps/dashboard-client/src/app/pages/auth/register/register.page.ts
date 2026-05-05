import { Component, inject, signal, computed } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";

import { AuthSessionStore } from "@timely/auth";
import { TimelyApiService } from "@timely/api-client";
import { AuthShellComponent } from "../../../layout/auth-shell.component";
import { ToastService } from "../../../shared/services";

const SCHOOL_TYPE_ICONS: Record<string, string> = {
  "collège": "school",
  "lycée": "account_balance",
  "groupe scolaire": "domain"
};

@Component({
  selector: "timely-register-page",
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    AuthShellComponent
  ],
  templateUrl: "./register.page.html"
})
export class RegisterPageComponent {
  private readonly api = inject(TimelyApiService);
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthSessionStore);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  readonly loading = signal(false);
  readonly hidePassword = signal(true);
  readonly contactMode = signal<"email" | "phone">("email");

  readonly schoolTypes = toSignal(this.api.getSchoolTypes(), { initialValue: [] });

  iconFor(value: string): string {
    return SCHOOL_TYPE_ICONS[value] ?? "school";
  }

  readonly form = this.fb.nonNullable.group({
    school_name: ["", [Validators.required, Validators.minLength(2)]],
    school_type: ["lycée", [Validators.required]],
    city: [""],
    country: [""],
    full_name: ["", [Validators.required, Validators.minLength(2)]],
    email: ["", [Validators.required, Validators.email]],
    phone: ["", []],
    password: ["", [Validators.required, Validators.minLength(8)]]
  });

  isEmailMode = computed(() => this.contactMode() === "email");
  isPhoneMode = computed(() => this.contactMode() === "phone");

  togglePasswordVisibility(): void {
    this.hidePassword.update((hidden) => !hidden);
  }

  changeContactMode(mode: "email" | "phone"): void {
    this.contactMode.set(mode);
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
        school_name: rawValue.school_name,
        school_type: rawValue.school_type,
        city: rawValue.city.trim() || undefined,
        country: rawValue.country.trim() || undefined,
        full_name: rawValue.full_name,
        email: this.isEmailMode() ? rawValue.email : undefined,
        phone: this.isPhoneMode() ? rawValue.phone : undefined,
        password: rawValue.password
      };

      await this.auth.signup(payload);

      const redirectParams: Record<string, string> = { source: "register" };

      if (this.isEmailMode()) {
        redirectParams["email"] = rawValue.email;
      } else {
        redirectParams["phone"] = rawValue.phone;
      }

      await this.router.navigate(["/auth/verify-otp"], { queryParams: redirectParams });
    } catch (error) {
      this.toast.error(error instanceof Error ? error.message : "Inscription impossible.");
    } finally {
      this.loading.set(false);
    }
  }
}
