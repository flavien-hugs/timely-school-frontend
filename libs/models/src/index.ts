export type SubscriptionStatus =
  | "TRIAL"
  | "PENDING_PAYMENT"
  | "ACTIVE"
  | "PAST_DUE"
  | "GRACE_PERIOD"
  | "SUSPENDED"
  | "CANCELLED"
  | "EXPIRED";

export type BillingCycle = "MONTHLY" | "YEARLY";

export interface SchoolTypeOption {
  value: string;
  label: string;
}

export interface School {
  id: string;
  name: string;
  type: string;
  city: string;
  country: string;
}

export interface User {
  id: string;
  school_id: string;
  full_name: string;
  email: string;
  role: string;
  email_verified: boolean;
}

export interface Subscription {
  id: string;
  school_id: string;
  plan_id: string;
  status: SubscriptionStatus;
  billing_cycle: BillingCycle;
  trial_ends_at: string | null;
  current_period_start: string;
  current_period_end: string;
  cancelled_at: string | null;
}

export interface Plan {
  id: string;
  name: string;
  description: string;
  price_monthly: number;
  price_yearly: number;
  max_classes: number;
  max_teachers: number;
  max_students: number;
  max_generations_per_month: number;
  can_export_pdf: boolean;
  can_export_excel: boolean;
  can_import_excel: boolean;
  can_use_public_links: boolean;
  can_use_teacher_space: boolean;
  can_use_student_space: boolean;
  is_active: boolean;
}

export interface Payment {
  id: string;
  subscription_id: string;
  amount: number;
  currency: string;
  status: "PENDING_REVIEW" | "APPROVED" | "REJECTED";
  payment_method: string;
  provider_reference: string | null;
  paid_at: string | null;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: "bearer";
  user: User;
  school: School;
  subscription: Subscription;
}

export interface SessionResponse {
  user: User;
  school: School;
  subscription: Subscription;
}

export interface SubscriptionDetails {
  subscription: Subscription;
  plan: Plan;
  latest_payment: Payment | null;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface SignupPayload {
  school_name: string;
  school_type: string;
  full_name: string;
  email?: string;
  phone?: string;
  password: string;
}

export interface LoginPayload {
  email?: string;
  phone?: string;
  password: string;
}

export interface OtpRequestPayload {
  email: string;
}

export interface OtpVerifyPayload {
  email: string;
  code: string;
}

export interface ForgotPasswordPayload {
  email?: string;
  phone?: string;
}

export interface ResetPasswordPayload {
  email: string;
  token: string;
  new_password: string;
}

export interface AuthActionResponse {
  message: string;
  dev_code: string | null;
  dev_token: string | null;
}
