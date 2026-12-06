"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { SITE_CONFIG } from "@/config/siteConfig";
import { loginUser, registerUser } from "@/modules/auth/api";
import { useAuth } from "@/modules/auth/hooks";

export default function SiteHeader() {
  const { user, logout, refresh } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isRegister, setIsRegister] = useState(true);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [scrollRatio, setScrollRatio] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollRatio(Math.min(100, Math.round((window.scrollY / maxScroll) * 100)));
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    return () => window.removeEventListener("scroll", updateProgress);
  }, []);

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
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060913]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          {/* Geometric LiDAR-inspired Brand Mark */}
          <Link href="/" className="flex items-center gap-3" id={SITE_CONFIG.brand.wordmarkId}>
            <svg
              viewBox="0 0 40 28"
              className="h-7 w-10 shrink-0 text-white"
              aria-hidden="true"
              fill="none"
            >
              <path
                d="M3 24L16 6L24 16L37 4"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M11 24L20 12L30 24"
                stroke="#22d3ee"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="37" cy="4" r="2.6" fill="#f97316" />
            </svg>
            <div className="leading-none">
              <span className="font-display text-lg font-bold tracking-tight text-white">
                {SITE_CONFIG.brand.name}
              </span>
              <span className="ml-1.5 font-mono text-[10px] tracking-[0.2em] text-orange-400 uppercase">
                {SITE_CONFIG.brand.suffix}
              </span>
            </div>
          </Link>

          {/* Architectural Navigation */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-6 font-mono text-[11px] tracking-[0.16em] text-slate-400 lg:flex"
          >
            {SITE_CONFIG.navigation.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`transition hover:text-white ${
                  item.label === "PRO TIER" ? "text-orange-400 hover:text-orange-300" : ""
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Telemetry Rank Pill + Action Button */}
          <div className="flex items-center gap-2.5">
            {user ? (
              <>
                <div className="hidden items-center gap-2.5 rounded-full border border-slate-700/90 bg-[#0b1121] px-3.5 py-1.5 font-mono text-[11px] sm:flex">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full border border-cyan-400/50 text-[10px] text-cyan-300">
                    {user.plan === "PRO" ? "★" : "1"}
                  </span>
                  <div className="leading-tight">
                    <div className="font-bold text-white uppercase">@{user.username}</div>
                    <div className="text-[10px] text-slate-400">
                      {user.eloRating} ELO · {user.xp} XP · 🔥 {user.currentStreak ?? 0}d
                    </div>
                  </div>
                </div>
                <Link
                  href="/battle"
                  className="hidden rounded-lg bg-orange-500 px-3.5 py-2 font-mono text-[11px] font-bold tracking-wider text-slate-950 uppercase transition hover:bg-orange-400 sm:inline-flex"
                >
                  START DUEL
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="cursor-pointer rounded-lg border border-slate-700/80 px-2.5 py-1.5 font-mono text-[11px] text-slate-300 transition hover:border-slate-500 hover:text-white"
                >
                  LOGOUT
                </button>
              </>
            ) : (
              <>
                <div className="hidden items-center gap-2.5 rounded-full border border-slate-800 bg-[#0b1121] px-3.5 py-1.5 font-mono text-[11px] sm:flex">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full border border-slate-700 text-[10px] text-slate-400">
                    0
                  </span>
                  <div className="leading-tight">
                    <div className="text-[10px] font-semibold tracking-wider text-slate-300 uppercase">
                      CODER NODE
                    </div>
                    <div className="text-[10px] text-slate-500">Ready · 20 DSA</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="cursor-pointer rounded-lg bg-orange-500 px-4 py-2 font-mono text-[11px] font-bold tracking-wider text-slate-950 uppercase transition hover:bg-orange-400"
                >
                  JOIN ARENA
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="cursor-pointer rounded-lg border border-slate-700 bg-[#0b1121] px-2.5 py-2 font-mono text-xs text-slate-200 lg:hidden"
            >
              {mobileMenuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-slate-800 bg-[#070b17] px-4 py-4 font-mono text-xs tracking-wider text-slate-300 lg:hidden"
          >
            <div className="flex flex-col gap-3">
              {SITE_CONFIG.navigation.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-1 transition hover:text-orange-400"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>
        )}

        {/* Cyan-to-Orange Scroll Scan Progress Bar */}
        <div className="h-[2px] w-full bg-slate-900">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-orange-500 transition-[width] duration-75"
            style={{ width: `${scrollRatio}%` }}
          />
        </div>
      </header>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-dialog-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#0b1121] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono text-[10px] tracking-[0.18em] text-orange-400 uppercase">
                  TELEMETRY AUTHENTICATION
                </span>
                <h2 id="auth-dialog-title" className="font-display mt-1 text-2xl font-bold text-white">
                  {isRegister ? "Create Arena Node" : "Sign In to Arena"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="cursor-pointer rounded-lg border border-slate-800 px-2.5 py-1 font-mono text-xs text-slate-400 hover:text-white"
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
                  className="w-full rounded-lg border border-slate-700 bg-[#060913] px-4 py-3 text-sm text-white outline-none focus:border-orange-500"
                />
              )}
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isRegister ? "Email address" : "Email or Username"}
                className="w-full rounded-lg border border-slate-700 bg-[#060913] px-4 py-3 text-sm text-white outline-none focus:border-orange-500"
              />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 6 chars)"
                className="w-full rounded-lg border border-slate-700 bg-[#060913] px-4 py-3 text-sm text-white outline-none focus:border-orange-500"
              />

              {authError && (
                <p className="rounded-lg border border-rose-500/40 bg-rose-950/50 p-2.5 text-xs font-medium text-rose-300">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full cursor-pointer rounded-lg bg-orange-500 py-3 font-mono text-xs font-bold tracking-widest text-slate-950 uppercase transition hover:bg-orange-400"
              >
                {submitting ? "SYNCING..." : isRegister ? "CREATE ACCOUNT →" : "AUTHENTICATE →"}
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                setIsRegister((p) => !p);
                setAuthError(null);
              }}
              className="mt-4 w-full cursor-pointer text-center font-mono text-xs text-cyan-400 hover:underline"
            >
              {isRegister ? "Already verified? Sign In" : "New coder? Create an account"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
