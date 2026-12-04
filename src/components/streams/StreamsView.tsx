"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import type { PublicStream } from "@/lib/streams";
import { useStreamState } from "@/lib/useStreamState";
import { useDemo } from "@/lib/demo-store";
import { Player } from "./Player";
import { Ticker } from "./Ticker";
import { Chat } from "./Chat";
import { QuickPick } from "./QuickPick";
import { PoolCard, StreamCard } from "./LiveNow";
import { MarketActivity } from "./MarketActivity";
import { IconClose, IconFlag, IconShare } from "../icons";

export function StreamsView({ stream, others }: { stream: PublicStream; others: PublicStream[] }) {
  const { state, position } = useStreamState(stream.id);
  const { settle, toast } = useDemo();
  const [activity, setActivity] = useState(false);
  const [tip, setTip] = useState(true);
  const [overlays, setOverlays] = useState(true);

  // Settle demo picks once the replay reaches each market's result.
  useEffect(() => {
    state?.markets.forEach((m) => { if (m.outcome) settle(m.key, m.outcome); });
  }, [state, settle]);

  const markets = state?.markets.filter((m) => m.kind === "quick") ?? [];
  const live = markets.filter((m) => m.status !== "resolved").reverse();
  const done = markets.filter((m) => m.status === "resolved").slice(-3).reverse();
  const rail = [...live, ...done].slice(0, 4);
  const viewers = state?.viewers ?? stream.baseViewers;

  return (
    <>
      <Ticker items={state?.ticker ?? []} />
      <div className="mx-auto grid max-w-[1790px] grid-cols-[minmax(0,1fr)_425px] gap-[22px] px-[22px] pb-24 pt-9 xl:px-0">
        <div className="min-w-0">
          <div className={overlays ? "" : "[&_.pointer-events-none]:hidden"}>
            <Player stream={stream} position={position} available={state?.available ?? true} viewers={viewers} />
          </div>

          <div className="relative mt-[18px] rounded-[22px] bg-card">
            <div className="flex items-center gap-4 px-6 py-5">
              <img src="/img/avatar.png" alt="" className="h-[72px] w-[72px] rounded-full" />
              <div>
                <div className="font-display text-[29px] font-extrabold leading-tight">{stream.displayName}</div>
                <div className="text-[18px] text-[#a5a4ae]">@{stream.handle}</div>
              </div>
            </div>
            <div className="border-t border-[#26262c] px-6 pb-8 pt-6">
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-[20px] font-medium text-[#cfced6]">{stream.game}</div>
                  <div className="mt-1 text-[44px] font-medium leading-tight">{stream.title}</div>
                  <div className="mt-2 flex items-center gap-2 text-[18px] text-[#a5a4ae]"><span className="h-2.5 w-2.5 rounded-full bg-[#9b7dff]" /><b className="text-white">{viewers}</b> watching</div>
                </div>
                <div className="flex items-center gap-3 pb-6">
                  <div className="relative">
                    <span className="absolute -top-4 right-[-6px] rotate-[6deg] rounded-full bg-[#7be35a] px-2.5 py-0.5 font-display text-[15px] font-extrabold text-black">Free pack</span>
                    <button onClick={() => { navigator.clipboard?.writeText(window.location.href); toast("Link copied"); }} className="flex items-center gap-2.5 rounded-2xl bg-white px-7 py-4 font-display text-[22px] font-extrabold text-black"><IconShare className="h-6 w-6" />Share</button>
                  </div>
                  <button onClick={() => toast("Thanks, flagged for review (demo)")} className="flex h-[58px] w-[54px] items-center justify-center rounded-2xl bg-[#1f1f24]"><IconFlag className="h-5 w-5" /></button>
                </div>
              </div>
            </div>
            <button onClick={() => setActivity(true)} className="absolute -bottom-[26px] left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-b-2xl rounded-t-md bg-sun px-6 py-3.5 font-display text-[22px] font-extrabold text-black">
              <span className="h-4 w-4 rounded-[3px] border-2 border-black/50 bg-black/10" />Market activity
            </button>
          </div>

          {tip && (
            <div className="mt-12 flex items-center justify-between px-2 text-[17px]">
              <span><b className="mr-3 text-[#b9a5ff]">Tip</b><span className="text-[#cfced6]">You can disable stream overlays in </span>
                <button onClick={() => { setOverlays((o) => !o); toast(overlays ? "Stream overlays hidden" : "Stream overlays shown"); }} className="underline underline-offset-2">Settings</button></span>
              <button onClick={() => setTip(false)} className="text-[#cfced6]"><IconClose className="h-4 w-4" /></button>
            </div>
          )}

          <h2 className="mb-5 mt-16 text-[24px] font-medium">Replaying now</h2>
          <div className="grid grid-cols-2 gap-[18px]">
            {others.map((o) => [<StreamCard key={o.id} s={o} />, <PoolCard key={o.id + "-pool"} s={o} />])}
          </div>
        </div>

        <aside className="space-y-[22px]">
          <Chat items={state?.chat ?? []} streamId={stream.id} />
          {rail.map((m) => <QuickPick key={m.key} m={m} position={position} streamId={stream.id} />)}
          {state && rail.length === 0 && <div className="rounded-[22px] bg-card p-6 text-muted">Quick picks appear here as the replay reaches them.</div>}
        </aside>
      </div>
      {activity && <MarketActivity markets={state?.markets ?? []} onClose={() => setActivity(false)} />}
    </>
  );
}
