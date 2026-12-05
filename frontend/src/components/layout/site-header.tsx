"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { loginUser, registerUser } from "@/modules/auth/api";
import { useAuth } from "@/modules/auth/hooks";

export default function SiteHeader() {
  const { user, logout, refresh } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [isRegister, setIsRegister] = useState(true);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleAuthSubmit(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setSubmitting(true);
    try {
      if (isRegister) {
        await registerUser(username, email, password);
      } else {
        await loginUser(email || username, password);
      }
      await refresh();
      setModalOpen(false);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#060911]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 font-mono text-sm font-black text-slate-950">
                AC
              </span>
              <span className="text-base font-black tracking-tight text-white">
                AlgoCraft Arena
              </span>
            </Link>

            <nav className="hidden items-center gap-4 text-sm font-semibold text-slate-300 sm:flex">
              <Link href="/" className="transition hover:text-amber-300">
                Problems
              </Link>
              <Link href="/battle" className="transition hover:text-amber-300">
                1v1 Battle
              </Link>
              <Link href="/leaderboard" className="transition hover:text-amber-300">
                Leaderboard
              </Link>
              <Link href="/pricing" className="font-bold text-amber-300 transition hover:text-amber-200">
                Pro 👑
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <div className="hidden items-center gap-2 rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-bold sm:flex">
                  {user.plan === "PRO" && (
                    <>
                      <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-black text-slate-950">
                        PRO 👑
                      </span>
                      <span className="text-slate-600">•</span>
                    </>
                  )}
                  <span className="text-orange-400" title={`Best streak: ${user.bestStreak ?? 0}d`}>
                    🔥 {user.currentStreak ?? 0}d
                  </span>
                  <span className="text-slate-600">•</span>
                  <span className="text-amber-300">{user.eloRating} ELO</span>
                  <span className="text-slate-600">•</span>
                  <span className="text-sky-300">{user.xp} XP</span>
                </div>
                <span className="font-mono text-xs font-bold text-slate-200">@{user.username}</span>
                <button
                  type="button"
                  onClick={logout}
                  className="cursor-pointer rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-bold text-slate-300 hover:border-slate-500 hover:text-white"
                >
                  Logout
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="cursor-pointer rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 transition hover:brightness-110"
              >
                Sign In / Join Arena
              </button>
            )}
          </div>
        </div>
      </header>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-white">
                {isRegister ? "Create Arena Account" : "Sign In to Arena"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cursor-pointer text-sm font-bold text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="mt-5 space-y-3">
              {isRegister && (
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username (e.g. anushka_dev)"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-amber-400"
                />
              )}
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isRegister ? "Email address" : "Email or Username"}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-amber-400"
              />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 6 chars)"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-amber-400"
              />

              {authError && (
                <p className="rounded-xl bg-rose-950/60 p-2.5 text-xs font-semibold text-rose-300">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 py-3 text-sm font-black text-slate-950"
              >
                {submitting ? "Please wait..." : isRegister ? "Create Account" : "Sign In"}
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                setIsRegister((p) => !p);
                setAuthError(null);
              }}
              className="mt-4 w-full cursor-pointer text-center text-xs font-semibold text-sky-400 hover:underline"
            >
              {isRegister ? "Already have an account? Sign In" : "New here? Create an account"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
