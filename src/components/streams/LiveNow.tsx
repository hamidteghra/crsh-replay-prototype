"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useState } from "react";
import type { PublicStream } from "@/lib/streams";
import { useStreamState } from "@/lib/useStreamState";
import { useDemo } from "@/lib/demo-store";
import { IconEye, IconLock, IconPlay } from "../icons";
import { CoinBar, PickForm } from "./QuickPick";

export function StreamCard({ s }: { s: PublicStream }) {
  const { state } = useStreamState(s.id, 5000);
  return (
    <Link href={`/?showId=${s.id}`} className="group block overflow-hidden rounded-[22px] bg-card">
      <div className="relative aspect-[16/9] overflow-hidden">
        <img src={s.thumbnail} alt="" className="h-full w-full object-cover transition group-hover:scale-[1.02]" />
        <span className="absolute left-0 top-0 flex items-center gap-1.5 rounded-br-xl bg-violet px-3.5 py-2 text-[14px] font-extrabold"><span className="h-1.5 w-1.5 rounded-full bg-white" />REPLAY</span>
        <span className="absolute right-3 top-3 flex items-center gap-1.5 rounded-xl bg-black/70 px-3 py-1.5 text-[15px] font-bold"><IconEye className="h-4 w-4" />{state?.viewers ?? s.baseViewers}</span>
        <span className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-xl bg-white px-6 py-3 text-[16px] font-bold text-black"><IconPlay className="h-4 w-4" />Watch</span>
      </div>
      <div className="px-7 py-5">
        <div className="font-display text-[20px] font-extrabold">{s.displayName}</div>
        <div className="mt-2 flex items-center justify-center gap-2 text-[14px] text-[#a5a4ae]">
          <span className="flex h-5 w-5 items-center justify-center rounded bg-[#ff7a1a] text-[10px] font-extrabold text-black">2K</span>{s.game} · {s.handle}
        </div>
      </div>
    </Link>
  );
}

export function PoolCard({ s }: { s: PublicStream }) {
  const { state, position } = useStreamState(s.id, 3000);
  const { picks, settle } = useDemo();
  const [side, setSide] = useState<"YES" | "NO" | null>(null);
  const m = state?.markets.filter((x) => x.kind === "pool").at(-1);

  useEffect(() => {
    state?.markets.forEach((x) => { if (x.outcome) settle(x.key, x.outcome); });
  }, [state, settle]);

  if (!m) return <div className="rounded-[22px] bg-card p-10 text-muted">Waiting for the next pool…</div>;
  const open = m.status === "open" && position < m.closeAt;
  const mine = picks.find((p) => p.key === m.key);
  const statusLabel = open ? "Entries open" : m.status === "locked" ? "Market locked" : m.outcome === "VOID" ? "Refunded" : `${m.outcome} landed`;
  const box = (sd: "YES" | "NO") => (
    <button disabled={!open || !!mine} onClick={() => setSide(side === sd ? null : sd)}
      className={`rounded-xl p-4 text-left ${sd === "YES" ? "bg-yes-bg" : "bg-no-bg"} ${mine?.side === sd ? "ring-2 ring-lime" : ""} ${open && !mine ? "hover:brightness-125" : ""}`}>
      <div className="flex items-center justify-between text-[16px] font-bold">{sd}{!open && <IconLock className="h-4 w-4 text-[#bdbcc6]" />}</div>
      <div className={`mt-2 font-display text-[22px] font-extrabold ${sd === "YES" ? "text-lilac" : "text-win"}`}>{open ? `${(sd === "YES" ? m.yesMult : m.noMult).toFixed(2)}x` : "—"}</div>
      <div className="mt-1 text-[14px] text-[#cfced6]">{sd === "YES" ? m.yesPeople : m.noPeople} participants</div>
    </button>
  );
  return (
    <div className="rounded-[22px] border border-[#26262c] bg-[#121215] p-9">
      <span className="rounded-md bg-pool px-3 py-1 text-[15px] font-extrabold">POOL</span>
      <div className="mt-4 text-[15px] font-semibold text-[#b9a5ff]">{statusLabel}</div>
      <h3 className="mt-1 text-[30px] font-bold leading-tight">{m.question}</h3>
      <div className="mt-5 grid grid-cols-2 gap-3">{box("YES")}{box("NO")}</div>
      {side && open && !mine && <PickForm m={m} streamId={s.id} side={side} onDone={() => setSide(null)} />}
      <CoinBar yes={m.yesCoins} no={m.noCoins} />
    </div>
  );
}
