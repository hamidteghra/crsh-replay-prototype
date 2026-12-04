"use client";
import { useEffect, useRef, useState } from "react";
import type { PublicChat } from "@/lib/replay";
import { useDemo, fmt } from "@/lib/demo-store";
import { IconEye, IconInfo, IconSend } from "../icons";

export function Chat({ items, streamId }: { items: PublicChat[]; streamId: string }) {
  const { toast, picks } = useDemo();
  const box = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(true);
  const [showPicks, setShowPicks] = useState(false);
  const [info, setInfo] = useState(false);
  const lastId = items.at(-1)?.id;

  useEffect(() => {
    const el = box.current;
    if (el && stuck) el.scrollTop = el.scrollHeight;
  }, [lastId, stuck, showPicks]);

  const mine = picks.filter((p) => p.streamId === streamId).slice(0, 5);

  return (
    <div className="relative flex h-[600px] flex-col rounded-[22px] bg-card">
      <div className="mx-auto mt-3 h-1 w-12 rounded-full bg-[#3a3a42]" />
      <button onClick={() => setInfo((x) => !x)} className="absolute right-5 top-4 text-[#bdbcc6]"><IconInfo className="h-5 w-5" /></button>
      {info && <div className="animate-fadein absolute right-5 top-11 z-10 w-60 rounded-xl border border-line bg-[#111114] p-3 text-xs text-muted">This chat is a replay of the original broadcast with demo names. You can&apos;t post in a replay.</div>}
      <div ref={box} onScroll={(e) => { const el = e.currentTarget; setStuck(el.scrollHeight - el.scrollTop - el.clientHeight < 40); }}
        className="mt-3 flex-1 space-y-3.5 overflow-y-auto px-5 pb-3">
        {items.map((c) => c.system ? (
          <div key={c.id} className={`border-l-2 pl-3 text-[14px] leading-snug text-[#cfced6] ${c.system.outcome === "NO" ? "border-win" : "border-lilac"}`}>
            {c.system.outcome === "VOID" ? <b className="text-muted">REFUNDED</b> : <b className={c.system.outcome === "YES" ? "text-lilac" : "text-win"}>{c.system.outcome}</b>}
            {c.system.outcome === "VOID" ? " · " : " landed · "}{c.system.question} · {c.system.calls} player{c.system.calls === 1 ? "" : "s"} called it
          </div>
        ) : (
          <div key={c.id} className="text-[17px] leading-snug">
            <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded bg-[#2a2a30] align-[2px] text-[11px] font-bold text-[#cfced6]">o</span>
            <span className={`mr-2 font-display font-extrabold ${c.host ? "text-[#9b6bff]" : "text-[#6ee05a]"}`}>{c.name}</span>
            {c.host && <span className="mr-2 align-[2px] text-[12px] font-bold tracking-wide text-[#bdbcc6]">HOST</span>}
            <span className="text-white">{c.text}</span>
          </div>
        ))}
        {showPicks && mine.map((p) => (
          <div key={p.key} className="rounded-xl bg-[#111114] px-3 py-2 text-[13px] text-[#cfced6]">
            You picked <b className={p.side === "YES" ? "text-lilac" : "text-win"}>{p.side}</b> · {fmt(p.amount)} · {p.question}
          </div>
        ))}
      </div>
      {!stuck && (
        <button onClick={() => setStuck(true)} className="absolute bottom-[118px] left-1/2 -translate-x-1/2 rounded-full bg-violet px-5 py-2 text-[14px] font-bold">↓ New messages</button>
      )}
      <div className="px-5 pb-3">
        <div className="flex items-center rounded-2xl bg-[#1f1f24] px-5 py-3.5">
          <input onFocus={(e) => { e.currentTarget.blur(); toast("Replay chat is read-only"); }} placeholder="Write a message" className="flex-1 bg-transparent text-[17px] outline-none placeholder:text-[#8a8994]" />
          <IconSend className="h-5 w-5 text-[#8a8994]" />
        </div>
        <button onClick={() => setShowPicks((x) => !x)} className="ml-auto mt-3 flex items-center gap-1.5 text-[14px] font-bold text-[#cfced6]">
          <IconEye className="h-4 w-4" />{showPicks ? "Hide my picks" : "Show my picks"}
        </button>
      </div>
    </div>
  );
}
