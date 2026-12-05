import { apiFetch } from "@/lib/api";
import type { UserProfile } from "@/modules/auth/types";

export interface CheckoutResponse {
  orderRef: string;
  keyId: string;
  amountPaise: number;
  currency: string;
  plan: string;
  liveMode: boolean;
}

export interface PaymentSummary {
  id: number;
  provider: string;
  orderRef: string;
  paymentRef: string | null;
  plan: string;
  amountPaise: number;
  currency: string;
  status: string;
  paidAt: string | null;
}

export function createCheckoutOrder(plan: "PRO_MONTHLY" | "PRO_LIFETIME") {
  return apiFetch<CheckoutResponse>("/payments/checkout", {
    method: "POST",
    auth: true,
    body: JSON.stringify({ plan }),
  });
}

export function verifyCheckoutPayment(orderRef: string, paymentRef: string, signature?: string) {
  return apiFetch<UserProfile>("/payments/verify", {
    method: "POST",
    auth: true,
    body: JSON.stringify({ orderRef, paymentRef, signature: signature ?? "" }),
  });
}

export function fetchPaymentHistory() {
  return apiFetch<{ items: PaymentSummary[]; count: number }>("/payments/history", {
    auth: true,
  });
}
