import { HttpClient, HttpErrorResponse, HttpHeaders } from "@angular/common/http";
import { Injectable, InjectionToken, inject } from "@angular/core";
import { catchError, map, throwError, type Observable } from "rxjs";

import type {
  AuthResponse,
  AuthActionResponse,
  BillingCycle,
  ForgotPasswordPayload,
  LoginPayload,
  OtpRequestPayload,
  OtpVerifyPayload,
  PaginatedResponse,
  Payment,
  Plan,
  ResetPasswordPayload,
  SchoolTypeOption,
  SessionResponse,
  SignupPayload,
  SubscriptionDetails
} from "@timely/models";

export const TIMELY_API_BASE_URL = new InjectionToken<string>("TIMELY_API_BASE_URL", {
  providedIn: "root",
  factory: () => "http://127.0.0.1:8000"
});

const TOKEN_KEY = "timely_access_token";

@Injectable({ providedIn: "root" })
export class TimelyApiService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(TIMELY_API_BASE_URL);

  signup(payload: SignupPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(this.url("/auth/signup"), payload).pipe(catchError((error) => this.handleError(error)));
  }

  login(payload: LoginPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(this.url("/auth/login"), payload).pipe(catchError((error) => this.handleError(error)));
  }

  requestOtp(payload: OtpRequestPayload): Observable<AuthActionResponse> {
    return this.http.post<AuthActionResponse>(this.url("/auth/otp/request"), payload).pipe(catchError((error) => this.handleError(error)));
  }

  verifyOtp(payload: OtpVerifyPayload): Observable<SessionResponse> {
    return this.http.post<SessionResponse>(this.url("/auth/otp/verify"), payload).pipe(catchError((error) => this.handleError(error)));
  }

  forgotPassword(payload: ForgotPasswordPayload): Observable<AuthActionResponse> {
    return this.http.post<AuthActionResponse>(this.url("/auth/password/forgot"), payload).pipe(catchError((error) => this.handleError(error)));
  }

  resetPassword(payload: ResetPasswordPayload): Observable<AuthActionResponse> {
    return this.http.post<AuthActionResponse>(this.url("/auth/password/reset"), payload).pipe(catchError((error) => this.handleError(error)));
  }

  getSession(): Observable<SessionResponse> {
    return this.http.get<SessionResponse>(this.url("/auth/me"), {
      headers: this.authHeaders()
    }).pipe(catchError((error) => this.handleError(error)));
  }

  getSchoolTypes(): Observable<SchoolTypeOption[]> {
    return this.http.get<SchoolTypeOption[]>(this.url("/reference/school-types")).pipe(
      catchError((error) => this.handleError(error))
    );
  }

  listPlans(): Observable<Plan[]> {
    return this.http
      .get<PaginatedResponse<Plan>>(this.url("/plans?size=50"), {
        headers: this.authHeaders()
      })
      .pipe(
        map((response) => response.items),
        catchError((error) => this.handleError(error))
      );
  }

  getSubscription(): Observable<SubscriptionDetails> {
    return this.http.get<SubscriptionDetails>(this.url("/subscription"), {
      headers: this.authHeaders()
    }).pipe(catchError((error) => this.handleError(error)));
  }

  selectPlan(planId: string, billingCycle: BillingCycle): Observable<SubscriptionDetails> {
    return this.http.post<SubscriptionDetails>(
      this.url("/subscription/select-plan"),
      {
        plan_id: planId,
        billing_cycle: billingCycle
      },
      {
        headers: this.authHeaders()
      }
    ).pipe(catchError((error) => this.handleError(error)));
  }

  submitManualPayment(payload: { payment_method: string; provider_reference: string }): Observable<Payment> {
    return this.http.post<Payment>(this.url("/subscription/manual-payment"), payload, {
      headers: this.authHeaders()
    }).pipe(catchError((error) => this.handleError(error)));
  }

  getAccessToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  setAccessToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
  }

  clearAccessToken(): void {
    localStorage.removeItem(TOKEN_KEY);
  }

  private authHeaders(): HttpHeaders {
    const token = this.getAccessToken();
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
  }

  private url(path: string): string {
    return `${this.apiBaseUrl}${path}`;
  }

  private handleError(error: unknown): Observable<never> {
    if (error instanceof HttpErrorResponse) {
      const detail = error.error?.detail;
      const message = typeof detail === "string" ? detail : "Une erreur est survenue.";
      return throwError(() => new Error(message));
    }

    return throwError(() => new Error("Une erreur est survenue."));
  }
}
