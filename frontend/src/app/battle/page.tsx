"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/modules/auth/hooks";
import {
  createBattleRoom,
  getBattleRoom,
  joinBattleRoom,
  listOpenBattles,
  submitBattleSolution,
  type BattleRoomResponse,
  type BattleSubmitResponse,
} from "@/modules/battle/api";
import { getProblem } from "@/modules/problem/api";

export default function BattlePage() {
  const { user, refresh } = useAuth();
  const [openRooms, setOpenRooms] = useState<BattleRoomResponse[]>([]);
  const [activeRoom, setActiveRoom] = useState<BattleRoomResponse | null>(null);
  const [joinCode, setJoinCode] = useState("");
  const [code, setCode] = useState("");
  const [battleResult, setBattleResult] = useState<BattleSubmitResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    listOpenBattles()
      .then((res) => setOpenRooms(res.items))
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    if (!activeRoom || activeRoom.status === "COMPLETED") return;
    const id = setInterval(() => {
      getBattleRoom(activeRoom.roomCode)
        .then(setActiveRoom)
        .catch(() => {});
    }, 2500);
    return () => clearInterval(id);
  }, [activeRoom]);

  async function loadStarter(room: BattleRoomResponse) {
    setActiveRoom(room);
    setBattleResult(null);
    const detail = await getProblem(room.problemSlug);
    setCode(detail.starterJava);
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

  async function handleBattleSubmit() {
    if (!activeRoom) return;
    setError(null);
    setBusy(true);
    try {
      const res = await submitBattleSolution(activeRoom.roomCode, "java", code);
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

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white">1v1 Coding Battle Arena</h1>
          <p className="mt-1 text-sm text-slate-400">
            First player to pass all test cases wins +25 ELO rating.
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

      {activeRoom ? (
        <div className="space-y-5 rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <span className="font-mono text-xs text-amber-300">
                ROOM #{activeRoom.roomCode} • {activeRoom.status}
              </span>
              <h2 className="mt-1 text-xl font-black text-white">{activeRoom.problemTitle}</h2>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <div className="rounded-xl bg-slate-950 px-3 py-2">
                Host: <span className="font-bold text-sky-300">@{activeRoom.host.username}</span>{" "}
                ({activeRoom.host.eloRating})
              </div>
              <div className="rounded-xl bg-slate-950 px-3 py-2">
                Guest:{" "}
                <span className="font-bold text-amber-300">
                  {activeRoom.guest ? `@${activeRoom.guest.username}` : "Waiting..."}
                </span>
              </div>
            </div>
          </div>

          {activeRoom.winnerUsername && (
            <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/40 p-4 text-sm font-black text-emerald-300">
              🏆 Winner: @{activeRoom.winnerUsername} (+25 ELO!)
            </div>
          )}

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
              onClick={() => setActiveRoom(null)}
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
              {busy ? "Judging..." : "Submit Java Solution"}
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
              Sign in from the top bar to view open rooms or create a 1v1 challenge.
            </p>
          ) : openRooms.length === 0 ? (
            <p className="mt-3 text-sm text-slate-400">
              No waiting rooms yet — click &ldquo;+ Create 1v1 Room&rdquo; to start one!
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
