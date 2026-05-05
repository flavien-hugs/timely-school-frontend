import { computed, Injectable, inject, signal } from "@angular/core";
import { firstValueFrom } from "rxjs";

import { TimelyApiService } from "@timely/api-client";
import type { AuthActionResponse, AuthResponse, LoginPayload, OtpVerifyPayload, School, SessionResponse, SignupPayload, Subscription, User } from "@timely/models";

@Injectable({ providedIn: "root" })
export class AuthSessionStore {
  private readonly api = inject(TimelyApiService);
  private readonly userSignal = signal<User | null>(null);
  private readonly schoolSignal = signal<School | null>(null);
  private readonly subscriptionSignal = signal<Subscription | null>(null);

  readonly user = this.userSignal.asReadonly();
  readonly school = this.schoolSignal.asReadonly();
  readonly subscription = this.subscriptionSignal.asReadonly();
  readonly isAuthenticated = computed(() => Boolean(this.userSignal()));
  readonly isEmailVerified = computed(() => Boolean(this.userSignal()?.email_verified));
  readonly canAccessDashboard = computed(() => {
    const status = this.subscriptionSignal()?.status;
    return ["ACTIVE", "GRACE_PERIOD", "PENDING_PAYMENT"].includes(status ?? "");
  });

  hasToken(): boolean {
    return Boolean(this.api.getAccessToken());
  }

  async signup(payload: SignupPayload): Promise<void> {
    const response = await firstValueFrom(this.api.signup(payload));
    this.applyAuthResponse(response);
  }

  async login(payload: LoginPayload): Promise<void> {
    const response = await firstValueFrom(this.api.login(payload));
    this.applyAuthResponse(response);
  }

  async requestOtp(email: string): Promise<AuthActionResponse> {
    return firstValueFrom(this.api.requestOtp({ email }));
  }

  async verifyOtp(payload: OtpVerifyPayload): Promise<void> {
    const response = await firstValueFrom(this.api.verifyOtp(payload));
    this.applySession(response);
  }

  async ensureSession(): Promise<boolean> {
    if (!this.hasToken()) {
      return false;
    }

    if (this.userSignal() && this.schoolSignal() && this.subscriptionSignal()) {
      return true;
    }

    try {
      const response = await firstValueFrom(this.api.getSession());
      this.applySession(response);
      return true;
    } catch {
      this.logout();
      return false;
    }
  }

  updateSubscription(subscription: Subscription): void {
    this.subscriptionSignal.set(subscription);
  }

  landingUrl(): string {
    if (!this.isEmailVerified()) {
      return "/auth/verify-otp";
    }

    return this.canAccessDashboard() ? "/dashboard" : "/subscription";
  }

  logout(): void {
    this.api.clearAccessToken();
    this.userSignal.set(null);
    this.schoolSignal.set(null);
    this.subscriptionSignal.set(null);
  }

  private applyAuthResponse(response: AuthResponse): void {
    this.api.setAccessToken(response.access_token);
    this.applySession(response);
  }

  private applySession(response: SessionResponse): void {
    this.userSignal.set(response.user);
    this.schoolSignal.set(response.school);
    this.subscriptionSignal.set(response.subscription);
  }
}
