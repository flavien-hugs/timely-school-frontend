import { inject } from "@angular/core";
import type { CanActivateFn } from "@angular/router";
import { Router } from "@angular/router";

import { AuthSessionStore } from "./auth-session.store";

export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthSessionStore);
  const router = inject(Router);
  const hasSession = await auth.ensureSession();
  return hasSession ? true : router.parseUrl("/auth/login");
};

export const dashboardAccessGuard: CanActivateFn = async () => {
  const auth = inject(AuthSessionStore);
  const router = inject(Router);
  const hasSession = await auth.ensureSession();

  if (!hasSession) {
    return router.parseUrl("/auth/login");
  }

  if (!auth.isEmailVerified()) {
    return router.parseUrl("/auth/verify-otp");
  }

  return auth.canAccessDashboard() ? true : router.parseUrl("/subscription");
};

export const emailVerifiedGuard: CanActivateFn = async () => {
  const auth = inject(AuthSessionStore);
  const router = inject(Router);
  const hasSession = await auth.ensureSession();

  if (!hasSession) {
    return router.parseUrl("/auth/login");
  }

  return auth.isEmailVerified() ? true : router.parseUrl("/auth/verify-otp");
};

export const verificationGuard: CanActivateFn = async () => {
  const auth = inject(AuthSessionStore);
  const router = inject(Router);
  const hasSession = await auth.ensureSession();

  if (!hasSession) {
    return router.parseUrl("/auth/login");
  }

  return auth.isEmailVerified() ? router.parseUrl(auth.landingUrl()) : true;
};

export const guestGuard: CanActivateFn = async () => {
  const auth = inject(AuthSessionStore);
  const router = inject(Router);

  if (!auth.hasToken()) {
    return true;
  }

  const hasSession = await auth.ensureSession();
  if (!hasSession) {
    return true;
  }

  return router.parseUrl(auth.landingUrl());
};
