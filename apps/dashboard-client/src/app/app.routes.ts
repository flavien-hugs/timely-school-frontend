import type { Routes } from "@angular/router";

import { authGuard, dashboardAccessGuard, emailVerifiedGuard, guestGuard, verificationGuard } from "@timely/auth";

import { DashboardShellComponent } from "./layout/dashboard-shell.component";
import { DashboardPageComponent } from "./pages/dashboard/dashboard.page";
import { ForgotPasswordPageComponent } from "./pages/auth/forgot-password/forgot-password.page";
import { LoginPageComponent } from "./pages/auth/login/login.page";
import { ResetPasswordPageComponent } from "./pages/auth/reset-password/reset-password.page";
import { RegisterPageComponent } from "./pages/auth/register/register.page";
import { VerifyOtpPageComponent } from "./pages/auth/verify-otp/verify-otp.page";
import { PaymentPageComponent } from "./pages/billing/payment/payment.page";
import { SubscriptionPageComponent } from "./pages/billing/subscription/subscription.page";

export const routes: Routes = [
  {
    path: "auth",
    children: [
      {
        path: "login",
        component: LoginPageComponent,
        canActivate: [guestGuard]
      },
      {
        path: "register",
        component: RegisterPageComponent,
        canActivate: [guestGuard]
      },
      {
        path: "verify-otp",
        component: VerifyOtpPageComponent,
        canActivate: [verificationGuard]
      },
      {
        path: "forgot-password",
        component: ForgotPasswordPageComponent,
        canActivate: [guestGuard]
      },
      {
        path: "reset-password",
        component: ResetPasswordPageComponent,
        canActivate: [guestGuard]
      }
    ]
  },
  {
    path: "",
    component: DashboardShellComponent,
    canActivate: [authGuard, emailVerifiedGuard],
    children: [
      {
        path: "dashboard",
        component: DashboardPageComponent,
        canActivate: [dashboardAccessGuard]
      },
      {
        path: "subscription",
        component: SubscriptionPageComponent
      },
      {
        path: "payment",
        component: PaymentPageComponent
      },
      {
        path: "",
        pathMatch: "full",
        redirectTo: "dashboard"
      }
    ]
  },
  {
    path: "**",
    redirectTo: "dashboard"
  }
];
