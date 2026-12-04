"use client";
// Play-money wallet, picks, XP and claims. Lives only in this browser (localStorage):
// nothing here touches real CRSH accounts, ledgers or leaderboards.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Outcome } from "./streams";

export interface Pick {
  key: string; // market key (id:cycle)
  streamId: string;
  question: string;
  side: "YES" | "NO";
  amount: number;
  mult: number;
  placedAt: number;
  result?: "WIN" | "LOSS" | "VOID";
  payout?: number;
  settledAt?: number;
}
export interface LedgerRow {
  id: string;
  kind: "deposit" | "bonus" | "pick" | "settle";
  label: string;
  currency: "coin" | "ticket";
  amount: number;
  at: number;
}
interface DemoState {
  coins: number;
  tickets: number;
  xp: number;
  picks: Pick[];
  ledger: LedgerRow[];
  claims: string[]; // yyyy-mm-dd
  missionsDone: string[];
  rerolls: Record<string, number>;
}
const START: DemoState = { coins: 10000, tickets: 0, xp: 0, picks: [], ledger: [], claims: [], missionsDone: [], rerolls: {} };
const KEY = "crsh-demo-v1";
export const XP_PER_LEVEL = 400;
export const todayKey = (d = new Date()) => d.toISOString().slice(0, 10);

interface Ctx extends DemoState {
  ready: boolean;
  level: number;
  placePick: (p: Omit<Pick, "placedAt">) => string | null;
  settle: (key: string, outcome: Outcome) => void;
  addCoins: (n: number) => void;
  claimDaily: () => boolean;
  completeMission: (id: string, xp: number) => void;
  reroll: (slot: string) => void;
  reset: () => void;
  toast: (msg: string) => void;
  toastMsg: string | null;
}
const DemoCtx = createContext<Ctx | null>(null);

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<DemoState>(START);
  const [ready, setReady] = useState(false);
  const [toastMsg, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setS({ ...START, ...JSON.parse(raw) });
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(s));
  }, [s, ready]);

  const toast = useCallback((m: string) => {
    setToast(m);
    window.setTimeout(() => setToast((cur) => (cur === m ? null : cur)), 2600);
  }, []);

  const placePick: Ctx["placePick"] = (p) => {
    if (p.amount <= 0) return "Enter an amount";
    if (p.amount > s.coins) return "Not enough play coins";
    if (s.picks.some((x) => x.key === p.key)) return "You already picked this market";
    const now = Date.now();
    setS((c) => ({
      ...c,
      coins: c.coins - p.amount,
      xp: c.xp + 10,
      picks: [{ ...p, placedAt: now }, ...c.picks],
      ledger: [{ id: `pk-${p.key}`, kind: "pick", label: `${p.side} · ${p.question}`, currency: "coin", amount: -p.amount, at: now }, ...c.ledger],
    }));
    return null;
  };

  const settle = useCallback((key: string, outcome: Outcome) => {
    setS((c) => {
      const pick = c.picks.find((x) => x.key === key);
      if (!pick || pick.result) return c;
      const result = outcome === "VOID" ? "VOID" : outcome === pick.side ? "WIN" : "LOSS";
      const payout = result === "WIN" ? Math.round(pick.amount * pick.mult) : result === "VOID" ? pick.amount : 0;
      const now = Date.now();
      return {
        ...c,
        coins: c.coins + payout,
        xp: c.xp + (result === "WIN" ? 25 : 5),
        picks: c.picks.map((x) => (x.key === key ? { ...x, result, payout, settledAt: now } : x)),
        ledger: payout
          ? [{ id: `st-${key}`, kind: "settle" as const, label: `${result === "VOID" ? "Refund" : "Win"} · ${pick.question}`, currency: "coin" as const, amount: payout, at: now }, ...c.ledger]
          : c.ledger,
      };
    });
  }, []);

  const addCoins = (n: number) =>
    setS((c) => ({ ...c, coins: c.coins + n, ledger: [{ id: `dp-${Date.now()}`, kind: "deposit", label: "Play coins added (demo, no payment)", currency: "coin", amount: n, at: Date.now() }, ...c.ledger] }));

  const claimDaily = () => {
    const k = todayKey();
    if (s.claims.includes(k)) return false;
    setS((c) => ({ ...c, tickets: +(c.tickets + 0.05).toFixed(2), claims: [...c.claims, k], ledger: [{ id: `dc-${k}`, kind: "bonus", label: "Daily free claim", currency: "ticket", amount: 0.05, at: Date.now() }, ...c.ledger] }));
    return true;
  };

  const completeMission = (id: string, xp: number) =>
    setS((c) => (c.missionsDone.includes(id) ? c : { ...c, xp: c.xp + xp, missionsDone: [...c.missionsDone, id] }));
  const reroll = (slot: string) => setS((c) => ({ ...c, rerolls: { ...c.rerolls, [slot]: (c.rerolls[slot] ?? 0) + 1 } }));
  const reset = () => setS(START);

  const value = useMemo<Ctx>(
    () => ({ ...s, ready, level: Math.floor(s.xp / XP_PER_LEVEL), placePick, settle, addCoins, claimDaily, completeMission, reroll, reset, toast, toastMsg }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [s, ready, toastMsg, settle, toast],
  );
  // Everything is per-browser demo state, so render after the wallet loads (no server render).
  return <DemoCtx.Provider value={value}>{ready ? children : <div className="min-h-screen bg-ink" />}</DemoCtx.Provider>;
}

export function useDemo() {
  const c = useContext(DemoCtx);
  if (!c) throw new Error("useDemo outside provider");
  return c;
}

export const fmt = (n: number) => n.toLocaleString("en-US");
