"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/modules/auth/hooks";
import {
  createBattleRoom,
  getBattleRoom,
  joinBattleRoom,
  listOpenBattles,
  submitBattleSolution,
  subscribeBattleRoom,
  summonBotToBattle,
  type BattleRoomResponse,
  type BattleSubmitResponse,
} from "@/modules/battle/api";
import { getProblem } from "@/modules/problem/api";
import type { ProblemDetail } from "@/modules/problem/types";

type Lang = "java" | "javascript" | "python";

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function BattleArenaContent() {
  const searchParams = useSearchParams();
  const { user, refresh } = useAuth();
  const [openRooms, setOpenRooms] = useState<BattleRoomResponse[]>([]);
  const [activeRoom, setActiveRoom] = useState<BattleRoomResponse | null>(null);
  const [problemDetail, setProblemDetail] = useState<ProblemDetail | null>(null);
  const [joinCode, setJoinCode] = useState(() => (searchParams.get("room") ?? "").toUpperCase());
  const [lang, setLang] = useState<Lang>("java");
  const [code, setCode] = useState("");
  const [battleResult, setBattleResult] = useState<BattleSubmitResponse | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [copiedMsg, setCopiedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadStarter = useCallback(async (room: BattleRoomResponse) => {
    setActiveRoom(room);
    setBattleResult(null);
    const detail = await getProblem(room.problemSlug);
    setProblemDetail(detail);
    setLang("java");
    setCode(detail.starterJava);
  }, []);

  useEffect(() => {
    if (!user) return;
    listOpenBattles()
      .then((res) => setOpenRooms(res.items))
      .catch(() => {});
  }, [user, activeRoom]);

  // Real-time SSE room subscription + safety polling fallback
  useEffect(() => {
    if (!activeRoom || activeRoom.status === "COMPLETED") return;
    const roomCode = activeRoom.roomCode;
    const unsubscribe = subscribeBattleRoom(roomCode, setActiveRoom);
    const pollId = setInterval(() => {
      getBattleRoom(roomCode).then(setActiveRoom).catch(() => {});
    }, 5000);
    return () => {
      unsubscribe();
      clearInterval(pollId);
    };
  }, [activeRoom]);

  // Live duel elapsed timer
  useEffect(() => {
    if (!activeRoom?.startedAt || activeRoom.status !== "IN_PROGRESS") {
      return;
    }
    const startMs = new Date(activeRoom.startedAt).getTime();
    const update = () => {
      setElapsedSeconds(Math.max(0, Math.floor((Date.now() - startMs) / 1000)));
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [activeRoom?.startedAt, activeRoom?.status]);

  function handleLanguageSwitch(next: Lang) {
    setLang(next);
    if (!problemDetail) return;
    setCode(
      next === "java"
        ? problemDetail.starterJava
        : next === "javascript"
          ? problemDetail.starterJs
          : problemDetail.starterPython
    );
  }

  async function handleCreate() {
    if (!user) {
      setError("Sign in first to host a 1v1 battle.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const room = await createBattleRoom();
      await loadStarter(room);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create room");
    } finally {
      setBusy(false);
    }
  }

  async function handleJoin(codeToJoin: string) {
    if (!user) {
      setError("Sign in first to join a 1v1 battle.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const room = await joinBattleRoom(codeToJoin);
      await loadStarter(room);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not join room");
    } finally {
      setBusy(false);
    }
  }

  async function handleSummonBot() {
    if (!activeRoom) return;
    setError(null);
    setBusy(true);
    try {
      const updated = await summonBotToBattle(activeRoom.roomCode);
      setActiveRoom(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start @algo_bot duel");
    } finally {
      setBusy(false);
    }
  }

  async function handleBattleSubmit() {
    if (!activeRoom) return;
    setError(null);
    setBusy(true);
    try {
      const res = await submitBattleSolution(activeRoom.roomCode, lang, code);
      setBattleResult(res);
      setActiveRoom(res.room);
      window.dispatchEvent(new Event("algocraft-auth"));
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Battle submit failed");
    } finally {
      setBusy(false);
    }
  }

  function copyWithToast(text: string, label: string) {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedMsg(label);
    setTimeout(() => setCopiedMsg(null), 2500);
  }

  const botStage =
    activeRoom?.vsBot && activeRoom.status === "IN_PROGRESS"
      ? elapsedSeconds < 12
        ? "Analyzing constraints..."
        : elapsedSeconds < 28
          ? "Drafting O(n) solution..."
          : "Running hidden tests..."
      : null;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-block rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-0.5 text-[11px] font-black tracking-widest text-cyan-300 uppercase">
            Episode 2 • Live SSE + Bot Duels
          </span>
          <h1 className="mt-2 text-3xl font-black text-white">1v1 Coding Battle Arena</h1>
          <p className="mt-1 text-sm text-slate-400">
            Battle friends via live room link or summon @algo_bot anytime to win +25 ELO.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            placeholder="Room code (e.g. A7K9P2)"
            className="rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 font-mono text-xs text-white outline-none focus:border-amber-400"
          />
          <button
            type="button"
            disabled={busy || !joinCode.trim()}
            onClick={() => void handleJoin(joinCode)}
            className="cursor-pointer rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-bold text-white hover:border-slate-500"
          >
            Join Room
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleCreate()}
            className="cursor-pointer rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-2.5 text-xs font-black text-slate-950"
          >
            + Create 1v1 Room
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-rose-500/40 bg-rose-950/50 p-4 text-xs font-semibold text-rose-200">
          {error}
        </div>
      )}

      {copiedMsg && (
        <div className="mb-4 rounded-xl border border-emerald-500/40 bg-emerald-950/40 px-4 py-2 text-xs font-bold text-emerald-300">
          ✓ {copiedMsg}
        </div>
      )}

      {activeRoom ? (
        <div className="space-y-5 rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-amber-300">
                  ROOM #{activeRoom.roomCode} • {activeRoom.status}
                </span>
                {activeRoom.status === "IN_PROGRESS" && (
                  <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 font-mono text-xs font-black text-cyan-300">
                    ⏱ {formatClock(elapsedSeconds)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const url = `${window.location.origin}/battle?room=${activeRoom.roomCode}`;
                    copyWithToast(url, `Invite link copied (${activeRoom.roomCode})!`);
                  }}
                  className="cursor-pointer rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-bold text-slate-300 hover:border-amber-400"
                >
                  Copy Invite Link
                </button>
              </div>
              <h2 className="mt-1.5 text-xl font-black text-white">{activeRoom.problemTitle}</h2>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <div className="rounded-xl bg-slate-950 px-3 py-2">
                Host: <span className="font-bold text-sky-300">@{activeRoom.host.username}</span>{" "}
                ({activeRoom.host.eloRating})
              </div>
              <div className="rounded-xl bg-slate-950 px-3 py-2">
                Opponent:{" "}
                <span className="font-bold text-amber-300">
                  {activeRoom.guest ? `@${activeRoom.guest.username}` : "Waiting..."}
                </span>
                {botStage && <span className="ml-2 text-cyan-300">• {botStage}</span>}
              </div>
              {activeRoom.status === "WAITING" && user && activeRoom.host.userId === user.id && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleSummonBot()}
                  className="cursor-pointer rounded-xl bg-purple-500 px-3.5 py-2 text-xs font-black text-white hover:brightness-110"
                >
                  🤖 Battle @algo_bot Now
                </button>
              )}
            </div>
          </div>

          {activeRoom.winnerUsername && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-500/40 bg-emerald-950/40 p-4">
              <div>
                <div className="text-sm font-black text-emerald-300">
                  🏆 Winner: @{activeRoom.winnerUsername} (+25 ELO!)
                </div>
                <div className="mt-0.5 text-xs text-slate-300">
                  Solved {activeRoom.problemTitle} in {formatClock(elapsedSeconds)}
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  copyWithToast(
                    `🏆 I just won a 1v1 coding duel on AlgoCraft Arena (${activeRoom.problemTitle}, +25 ELO)! Challenge me: https://algocraft-arena.vercel.app/battle`,
                    "Victory flex card copied to clipboard!"
                  )
                }
                className="cursor-pointer rounded-xl bg-emerald-400 px-4 py-2 text-xs font-black text-slate-950"
              >
                Share Victory Card
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1">
              {(["java", "javascript", "python"] as Lang[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => handleLanguageSwitch(l)}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-extrabold uppercase ${
                    lang === l ? "bg-amber-400 text-slate-950" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
            {problemDetail && (
              <p className="text-xs text-slate-400">{problemDetail.constraintsText}</p>
            )}
          </div>

          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            rows={14}
            spellCheck={false}
            className="w-full rounded-2xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-slate-100 outline-none focus:border-amber-400"
          />

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setActiveRoom(null);
                setElapsedSeconds(0);
              }}
              className="cursor-pointer text-xs font-semibold text-slate-400 hover:text-white"
            >
              ← Leave Arena View
            </button>
            <button
              type="button"
              disabled={busy || activeRoom.status === "COMPLETED"}
              onClick={() => void handleBattleSubmit()}
              className="cursor-pointer rounded-xl bg-emerald-400 px-6 py-3 text-xs font-black text-slate-950 disabled:opacity-50"
            >
              {busy ? "Judging..." : `Submit ${lang.toUpperCase()} Solution`}
            </button>
          </div>

          {battleResult && (
            <div className="rounded-xl border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-slate-200">
              {battleResult.submission.verdict} — {battleResult.submission.outputLog}
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
          <h2 className="text-sm font-black tracking-wider text-slate-400 uppercase">
            Open Battle Rooms
          </h2>
          {!user ? (
            <p className="mt-3 text-sm text-slate-400">
              Sign in from the top bar to view open rooms, join a link, or battle @algo_bot.
            </p>
          ) : openRooms.length === 0 ? (
            <p className="mt-3 text-sm text-slate-400">
              No waiting rooms yet — click &ldquo;+ Create 1v1 Room&rdquo; to invite a friend or summon @algo_bot!
            </p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {openRooms.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950 p-4"
                >
                  <div>
                    <div className="font-mono text-xs font-bold text-amber-300">#{r.roomCode}</div>
                    <div className="text-sm font-bold text-white">{r.problemTitle}</div>
                    <div className="text-xs text-slate-400">Host: @{r.host.username}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleJoin(r.roomCode)}
                    className="cursor-pointer rounded-xl bg-sky-400 px-4 py-2 text-xs font-black text-slate-950"
                  >
                    Join
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </main>
  );
}

export default function BattlePage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-6xl px-4 py-8 text-slate-400">Loading Battle Arena...</main>}>
      <BattleArenaContent />
    </Suspense>
  );
}
