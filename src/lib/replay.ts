import type { Outcome, StreamConfig } from "./streams";
import { DEMO_TICKER_NAMES } from "./streams";

// Public (client-safe) shapes. Outcome is only present once the replay clock passes resolveAt.
export type MarketStatus = "open" | "locked" | "resolved";
export interface PublicMarket {
  id: string;
  key: string; // id + loop cycle, unique per showing
  kind: "quick" | "pool";
  question: string;
  yesMult: number;
  noMult: number;
  openAt: number;
  closeAt: number;
  resolveAt: number;
  status: MarketStatus;
  outcome?: Outcome;
  calls?: number;
  yesPeople: number;
  noPeople: number;
  yesCoins: number;
  noCoins: number;
}
export interface PublicChat { id: string; at: number; name: string; text: string; host?: boolean; system?: { outcome: Outcome; question: string; calls: number } }
export interface PublicTicker { id: string; name: string; side: "YES" | "NO"; amount: string; currency: "coin" | "ticket" }

export interface StreamState {
  id: string;
  serverNow: number;
  position: number; // seconds into the recording
  cycle: number;
  duration: number;
  delayHours: number;
  airedAt: number; // real-world time the moment on screen originally aired
  available: boolean;
  viewers: number;
  markets: PublicMarket[];
  chat: PublicChat[];
  ticker: PublicTicker[];
}

/** Replay clock: what moment of the recording should be on screen right now. */
export function replayClock(s: StreamConfig, now = Date.now()) {
  const target = now - s.delayHours * 3600_000;
  const elapsed = (target - s.recordedAt) / 1000;
  if (elapsed < 0) return { available: false, position: 0, cycle: 0, airedAt: target };
  if (!s.loop && elapsed > s.video.duration) return { available: false, position: s.video.duration, cycle: 0, airedAt: target };
  const cycle = s.loop ? Math.floor(elapsed / s.video.duration) : 0;
  const position = s.loop ? elapsed % s.video.duration : elapsed;
  return { available: true, position, cycle, airedAt: target };
}

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967296;
}

export function buildState(s: StreamConfig, now = Date.now()): StreamState {
  const { available, position, cycle, airedAt } = replayClock(s, now);
  const markets: PublicMarket[] = [];
  const chat: PublicChat[] = [];
  const ticker: PublicTicker[] = [];

  for (const m of s.timeline.markets) {
    if (m.openAt > position) continue;
    const status: MarketStatus = position >= m.resolveAt ? "resolved" : position >= m.closeAt ? "locked" : "open";
    // Synthetic crowd that grows while the market is open.
    const grow = Math.min(1, (Math.min(position, m.closeAt) - m.openAt) / (m.closeAt - m.openAt));
    const h = hash(m.id + cycle);
    const yesPeople = Math.round(grow * (2 + h * 9));
    const noPeople = Math.round(grow * (2 + (1 - h) * 9));
    markets.push({
      id: m.id,
      key: `${m.id}:${cycle}`,
      kind: m.kind,
      question: m.question,
      yesMult: m.yesMult,
      noMult: m.noMult,
      openAt: m.openAt,
      closeAt: m.closeAt,
      resolveAt: m.resolveAt,
      status,
      outcome: status === "resolved" ? m.outcome : undefined,
      calls: status === "resolved" ? m.calls : undefined,
      yesPeople,
      noPeople,
      yesCoins: yesPeople * Math.round(50 + h * 400),
      noCoins: noPeople * Math.round(50 + (1 - h) * 400),
    });
    if (status === "resolved") {
      chat.push({ id: `sys-${m.id}-${cycle}`, at: m.resolveAt, name: "", text: "", system: { outcome: m.outcome, question: m.question, calls: m.calls } });
      if (m.outcome !== "VOID") {
        for (let k = 0; k < Math.min(3, m.calls); k++) {
          const hk = hash(m.id + k + cycle);
          const mult = m.outcome === "YES" ? m.yesMult : m.noMult;
          const ticket = hk < 0.6;
          const stake = ticket ? 1 + hk * 40 : 500 + hk * 12000;
          const win = stake * (mult - 1);
          ticker.push({
            id: `${m.id}-${k}-${cycle}`,
            name: DEMO_TICKER_NAMES[Math.floor(hk * DEMO_TICKER_NAMES.length)],
            side: m.outcome,
            amount: ticket ? win.toFixed(2) : win >= 1000 ? (win / 1000).toFixed(win >= 10000 ? 2 : 1) + "k" : win.toFixed(0),
            currency: ticket ? "ticket" : "coin",
          });
        }
      }
    }
  }
  for (const c of s.timeline.chat) {
    if (c.at <= position) chat.push({ id: `c-${c.at}-${cycle}`, ...c });
  }
  chat.sort((a, b) => a.at - b.at);

  const viewers = Math.round(s.baseViewers + Math.sin(now / 60000) * 25 + Math.sin(now / 7000) * 6);

  return {
    id: s.id,
    serverNow: now,
    position,
    cycle,
    duration: s.video.duration,
    delayHours: s.delayHours,
    airedAt,
    available,
    viewers,
    markets: markets.slice(-12),
    chat: chat.slice(-40),
    ticker: ticker.slice(-16).reverse(),
  };
}
