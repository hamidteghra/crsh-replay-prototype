"use client";
import { useState } from "react";
import type { PublicMarket } from "@/lib/replay";
import { fmt, useDemo } from "@/lib/demo-store";
import { IconBolt, IconLock, IconPlus } from "../icons";

function mmss(s: number) {
  s = Math.max(0, Math.ceil(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
function Mult({ v, dim, color }: { v: number; dim: boolean; color: string }) {
  return (
    <span className={`font-display text-[30px] font-extrabold leading-none ${dim ? "text-[#5d5c66]" : color}`}>
      {v.toFixed(2)}<span className="text-[14px]">x</span>
    </span>
  );
}

export function CoinBar({ yes, no }: { yes: number; no: number }) {
  const total = yes + no;
  return (
    <>
      <div className="mt-4 flex items-center justify-between text-[15px]">
        <span><b className="font-extrabold text-lilac">YES</b> <span className="text-[#d9d8e0]">{fmt(yes)} COIN</span></span>
        <span><b className="font-extrabold text-win">NO</b> <span className="text-[#d9d8e0]">{fmt(no)} COIN</span></span>
      </div>
      <div className="hatch mt-2 flex h-3 overflow-hidden rounded-full bg-[#26252c]">
        {total > 0 && <><div className="h-full bg-[#9b7dff]" style={{ width: `${(yes / total) * 100}%` }} /><div className="h-full flex-1 bg-[#7ccf45]" /></>}
      </div>
    </>
  );
}

export function PickForm({ m, streamId, side, onDone }: { m: PublicMarket; streamId: string; side: "YES" | "NO"; onDone: () => void }) {
  const { placePick, toast, coins } = useDemo();
  const [amt, setAmt] = useState(500);
  const mult = side === "YES" ? m.yesMult : m.noMult;
  return (
    <div className="animate-fadein mt-3 rounded-2xl border border-line bg-[#111114] p-3">
      <div className="flex items-center justify-between text-sm">
        <span className="font-bold">Pick <span className={side === "YES" ? "text-lilac" : "text-win"}>{side}</span> at {mult.toFixed(2)}x</span>
        <span className="text-xs text-muted">{fmt(coins)} play coins</span>
      </div>
      <div className="mt-2 grid grid-cols-4 gap-1.5">
        {[100, 500, 1000, 5000].map((p) => (
          <button key={p} onClick={() => setAmt(p)} className={`rounded-lg py-1.5 text-xs font-bold ${amt === p ? "bg-violet" : "bg-[#1d1d22]"}`}>{p >= 1000 ? p / 1000 + "k" : p}</button>
        ))}
      </div>
      <input type="number" min={1} value={amt} onChange={(e) => setAmt(Math.floor(Number(e.target.value)))} className="mt-2 w-full rounded-lg bg-[#1d1d22] px-3 py-2 text-sm font-bold outline-none" />
      <p className="mt-2 text-[11px] leading-snug text-muted">This broadcast already aired. Replay pick with play money, the result shows when the replay reaches it.</p>
      <div className="mt-2 flex gap-2">
        <button onClick={onDone} className="flex-1 rounded-lg bg-[#1d1d22] py-2 text-sm font-bold">Cancel</button>
        <button onClick={() => {
          const err = placePick({ key: m.key, streamId, question: m.question, side, amount: amt, mult });
          if (err) toast(err); else { toast(`Locked ${side} · ${fmt(amt)} play coins`); onDone(); }
        }} className="flex-[2] rounded-lg bg-lime py-2 text-sm font-extrabold text-black">Lock pick · {fmt(amt || 0)}</button>
      </div>
    </div>
  );
}

export function QuickPick({ m, position, streamId }: { m: PublicMarket; position: number; streamId: string }) {
  const { picks } = useDemo();
  const [side, setSide] = useState<"YES" | "NO" | null>(null);
  const [showResult, setShowResult] = useState(false);
  const mine = picks.find((p) => p.key === m.key);
  const open = m.status === "open" && position < m.closeAt;
  const left = m.closeAt - position;
  const frac = Math.max(0, Math.min(1, left / (m.closeAt - m.openAt)));

  const box = (s: "YES" | "NO") => {
    const isYes = s === "YES";
    const chosen = mine?.side === s;
    return (
      <button data-testid={`pick-${s}`} disabled={!open || !!mine} onClick={() => setSide(side === s ? null : s)}
        className={`relative rounded-2xl p-4 text-left transition ${isYes ? "bg-yes-bg" : "bg-no-bg"} ${open && !mine ? "hover:brightness-125" : ""} ${chosen ? "ring-2 ring-lime" : ""} ${!open ? "opacity-90" : ""}`}>
        <div className="text-[15px] text-[#d9d8e0]">{isYes ? "Yes" : "No"}</div>
        <div className="text-[13px] text-[#a5a4ae]">{isYes ? m.yesPeople : m.noPeople} participants</div>
        <div className="mt-2 flex items-end justify-between">
          <Mult v={isYes ? m.yesMult : m.noMult} dim={!open} color={isYes ? "text-lilac" : "text-win"} />
          {open && !mine ? <IconPlus className={`mb-1 h-5 w-5 ${isYes ? "text-lilac" : "text-win"}`} /> : <IconLock className="mb-1 h-4 w-4 text-[#7d7c86]" />}
        </div>
      </button>
    );
  };

  return (
    <div className="rounded-[22px] bg-card p-5">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2 pt-1"><IconBolt className="h-5 w-5" /><span className="font-display text-[19px] font-extrabold">Quick pick</span></div>
        {open ? (
          <div className="text-right">
            <div className="text-[11px] font-bold tracking-[0.12em] text-[#bdbcc6]">CLOSES IN</div>
            <div className="font-display text-[34px] font-extrabold leading-none">{mmss(left)}</div>
          </div>
        ) : m.status === "locked" ? (
          <div className="text-right text-[17px] leading-tight">Market Locked<br />Awaiting Resolution</div>
        ) : null}
      </div>
      {m.status !== "resolved" && (
        <div className="mt-4 h-[7px] overflow-hidden rounded-full bg-[#2a2a30]">
          {open && <div className="h-full rounded-full bg-win transition-[width] duration-300" style={{ width: `${frac * 100}%` }} />}
        </div>
      )}
      <p className="mt-5 text-[17px] leading-snug">{m.question}</p>
      <div className="mt-4 grid grid-cols-2 gap-3">{box("YES")}{box("NO")}</div>
      {side && open && !mine && <PickForm m={m} streamId={streamId} side={side} onDone={() => setSide(null)} />}
      <CoinBar yes={m.yesCoins} no={m.noCoins} />
      {mine && (
        <div className="mt-3 flex items-center justify-between rounded-xl bg-[#111114] px-3 py-2 text-sm">
          <span>Your pick: <b className={mine.side === "YES" ? "text-lilac" : "text-win"}>{mine.side}</b> · {fmt(mine.amount)} coins</span>
          {mine.result && (
            <b className={mine.result === "WIN" ? "text-win" : mine.result === "LOSS" ? "text-[#ff7a7a]" : "text-muted"}>
              {mine.result === "WIN" ? `Won +${fmt(mine.payout! - mine.amount)}` : mine.result === "LOSS" ? `Lost −${fmt(mine.amount)}` : "Refunded"}
            </b>
          )}
        </div>
      )}
      {m.status === "locked" && (
        <div className="hatch-strong mt-4 flex items-center gap-2 rounded-lg bg-[#1f1f25] px-4 py-3 text-[15px] font-bold"><IconLock className="h-4 w-4" />Picks locked. Settles after the result.</div>
      )}
      {m.status === "resolved" && (
        <>
          <div className="hatch-strong mt-4 flex items-center gap-2 rounded-lg bg-[#1f1f25] px-4 py-3 text-[15px] font-bold">
            <IconLock className="h-4 w-4" />{m.outcome === "VOID" ? "Refunded" : <span><span className={m.outcome === "YES" ? "text-lilac" : "text-win"}>{m.outcome}</span> landed</span>}
          </div>
          <button onClick={() => setShowResult((x) => !x)} className="mt-4 text-[15px] font-bold underline underline-offset-4">View result</button>
          {showResult && (
            <div className="animate-fadein mt-3 rounded-xl bg-[#111114] p-3 text-sm text-[#d9d8e0]">
              {m.outcome === "VOID" ? "Market was cancelled. All picks refunded." : <>Result: <b>{m.outcome}</b> · {m.calls} players called it.</>}
            </div>
          )}
        </>
      )}
    </div>
  );
}
