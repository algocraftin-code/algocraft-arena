"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/modules/auth/hooks";
import {
  createCheckoutOrder,
  fetchPaymentHistory,
  verifyCheckoutPayment,
  type CheckoutResponse,
  type PaymentSummary,
} from "@/modules/billing/api";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export default function PricingPage() {
  const { user, refresh } = useAuth();
  const [busyPlan, setBusyPlan] = useState<string | null>(null);
  const [sandboxOrder, setSandboxOrder] = useState<CheckoutResponse | null>(null);
  const [history, setHistory] = useState<PaymentSummary[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    fetchPaymentHistory()
      .then((res) => setHistory(res.items))
      .catch(() => {});
  }, [user]);

  async function loadRazorpayScript(): Promise<boolean> {
    if (window.Razorpay) return true;
    return new Promise((resolve) => {
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.body.appendChild(s);
    });
  }

  async function handleCheckout(plan: "PRO_MONTHLY" | "PRO_LIFETIME") {
    if (!user) {
      setError("Please click 'Sign In / Join Arena' in the top bar first.");
      return;
    }
    setError(null);
    setStatusMsg(null);
    setBusyPlan(plan);
    try {
      const order = await createCheckoutOrder(plan);
      if (!order.liveMode) {
        setSandboxOrder(order);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setError("Failed to load Razorpay Checkout script.");
        return;
      }

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amountPaise,
        currency: order.currency,
        name: "AlgoCraft Arena",
        description: plan === "PRO_LIFETIME" ? "AlgoCraft PRO Lifetime" : "AlgoCraft PRO Monthly",
        order_id: order.orderRef,
        prefill: { name: user.username, email: user.email },
        handler: async (resp: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          await verifyCheckoutPayment(
            resp.razorpay_order_id,
            resp.razorpay_payment_id,
            resp.razorpay_signature
          );
          window.dispatchEvent(new Event("algocraft-auth"));
          await refresh();
          const h = await fetchPaymentHistory();
          setHistory(h.items);
          setStatusMsg("🎉 Welcome to AlgoCraft PRO! Unlimited AI Reviews unlocked.");
        },
      });
      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start checkout");
    } finally {
      setBusyPlan(null);
    }
  }

  async function handleSandboxConfirm() {
    if (!sandboxOrder) return;
    setError(null);
    setBusyPlan("VERIFY");
    try {
      await verifyCheckoutPayment(
        sandboxOrder.orderRef,
        `pay_demo_${Date.now()}`,
        "sandbox_signature"
      );
      setSandboxOrder(null);
      window.dispatchEvent(new Event("algocraft-auth"));
      await refresh();
      const h = await fetchPaymentHistory();
      setHistory(h.items);
      setStatusMsg("🎉 AlgoCraft PRO Activated! Unlimited Gemini AI Reviews + PRO Badge unlocked.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setBusyPlan(null);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="text-center">
        <span className="inline-block rounded-full border border-amber-400/35 bg-amber-400/10 px-3.5 py-1 text-xs font-black tracking-widest text-amber-300 uppercase">
          Episode 3 • Razorpay Monetization + PRO Tier
        </span>
        <h1 className="mt-3 text-4xl font-black text-white">Upgrade to AlgoCraft PRO 👑</h1>
        <p className="mt-2 text-sm text-slate-400">
          Unlock Unlimited Gemini AI Mock Interviews, PRO Badge on Leaderboard &amp; Exclusive Hard Sheets.
        </p>
      </div>

      {statusMsg && (
        <div className="mt-6 rounded-2xl border border-emerald-500/40 bg-emerald-950/40 p-4 text-center text-sm font-bold text-emerald-300">
          {statusMsg}
        </div>
      )}
      {error && (
        <div className="mt-6 rounded-2xl border border-rose-500/40 bg-rose-950/40 p-4 text-center text-sm font-bold text-rose-200">
          {error}
        </div>
      )}

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="text-xs font-black text-slate-400 uppercase">Free Starter</div>
          <div className="mt-2 text-3xl font-black text-white">₹0</div>
          <ul className="mt-5 space-y-2.5 text-sm text-slate-300">
            <li>✓ All 20 DSA Problems &amp; Sheets</li>
            <li>✓ Unlimited 1v1 Battles + @algo_bot</li>
            <li>✓ 3 AI Mock Reviews / day</li>
          </ul>
          <div className="mt-6 rounded-xl border border-slate-700 py-2.5 text-center text-xs font-bold text-slate-400">
            {user?.plan === "PRO" ? "Included" : "Current Plan"}
          </div>
        </div>

        <div className="rounded-3xl border border-amber-400/60 bg-gradient-to-b from-amber-500/10 to-slate-900 p-6">
          <div className="text-xs font-black text-amber-300 uppercase">PRO Monthly</div>
          <div className="mt-2 text-3xl font-black text-white">
            ₹99 <span className="text-sm font-medium text-slate-400">/ month</span>
          </div>
          <ul className="mt-5 space-y-2.5 text-sm text-slate-200">
            <li>✓ Unlimited Gemini AI Mock Interviews</li>
            <li>✓ PRO 👑 Badge on Leaderboard</li>
            <li>✓ Priority 1v1 Battle Queue</li>
          </ul>
          <button
            type="button"
            disabled={busyPlan !== null || user?.plan === "PRO"}
            onClick={() => void handleCheckout("PRO_MONTHLY")}
            className="mt-6 w-full cursor-pointer rounded-xl bg-amber-400 py-3 text-sm font-black text-slate-950 disabled:opacity-50"
          >
            {user?.plan === "PRO" ? "PRO Active 👑" : busyPlan === "PRO_MONTHLY" ? "Starting..." : "Upgrade via Razorpay"}
          </button>
        </div>

        <div className="rounded-3xl border border-cyan-400/50 bg-slate-900/85 p-6">
          <div className="text-xs font-black text-cyan-300 uppercase">PRO Lifetime</div>
          <div className="mt-2 text-3xl font-black text-white">
            ₹499 <span className="text-sm font-medium text-slate-400">one-time</span>
          </div>
          <ul className="mt-5 space-y-2.5 text-sm text-slate-200">
            <li>✓ Everything in PRO Forever</li>
            <li>✓ All Future DSA Sheets Unlocked</li>
            <li>✓ Founding Member Leaderboard Flair</li>
          </ul>
          <button
            type="button"
            disabled={busyPlan !== null || user?.plan === "PRO"}
            onClick={() => void handleCheckout("PRO_LIFETIME")}
            className="mt-6 w-full cursor-pointer rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 py-3 text-sm font-black text-slate-950 disabled:opacity-50"
          >
            {user?.plan === "PRO" ? "PRO Active 👑" : busyPlan === "PRO_LIFETIME" ? "Starting..." : "Get Lifetime PRO"}
          </button>
        </div>
      </div>

      {sandboxOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-amber-400/50 bg-slate-900 p-6">
            <div className="text-xs font-black text-amber-300 uppercase">
              Razorpay Sandbox Checkout
            </div>
            <h2 className="mt-1 text-xl font-black text-white">Complete PRO Upgrade</h2>
            <p className="mt-2 text-xs text-slate-400">
              Order: <span className="font-mono text-slate-200">{sandboxOrder.orderRef}</span> •{" "}
              Amount: ₹{sandboxOrder.amountPaise / 100} {sandboxOrder.currency}
            </p>
            <p className="mt-2 rounded-xl bg-slate-950 p-3 text-xs text-slate-400">
              Running in safe Sandbox mode (add <code>RAZORPAY_KEY_ID</code> &amp;{" "}
              <code>RAZORPAY_KEY_SECRET</code> in backend env for live UPI/Card payments).
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setSandboxOrder(null)}
                className="flex-1 cursor-pointer rounded-xl border border-slate-700 py-2.5 text-xs font-bold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyPlan === "VERIFY"}
                onClick={() => void handleSandboxConfirm()}
                className="flex-1 cursor-pointer rounded-xl bg-emerald-400 py-2.5 text-xs font-black text-slate-950"
              >
                {busyPlan === "VERIFY" ? "Activating..." : "Simulate Pay & Unlock PRO"}
              </button>
            </div>
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div className="mt-10 rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
          <h2 className="text-sm font-black tracking-wider text-slate-400 uppercase">
            Payment Receipts
          </h2>
          <div className="mt-4 space-y-2 text-xs">
            {history.map((h) => (
              <div
                key={h.id}
                className="flex flex-wrap items-center justify-between rounded-xl bg-slate-950 px-4 py-3"
              >
                <span className="font-mono text-slate-200">{h.orderRef}</span>
                <span className="font-bold text-amber-300">{h.plan}</span>
                <span className="text-slate-300">₹{h.amountPaise / 100}</span>
                <span className="font-black text-emerald-300">{h.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
