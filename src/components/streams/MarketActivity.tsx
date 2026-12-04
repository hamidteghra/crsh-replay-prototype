"use client";
import type { PublicMarket } from "@/lib/replay";
import { IconClose } from "../icons";

export function MarketActivity({ markets, onClose }: { markets: PublicMarket[]; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60" onClick={onClose}>
      <div className="animate-fadein h-full w-full max-w-md overflow-y-auto border-l border-line bg-[#111114] p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-extrabold">Market activity</h3>
          <button onClick={onClose}><IconClose className="h-5 w-5" /></button>
        </div>
        <p className="mt-1 text-sm text-muted">Markets from this replay so far.</p>
        <div className="mt-5 space-y-2.5">
          {[...markets].reverse().map((m) => (
            <div key={m.key} className="rounded-2xl bg-card p-4">
              <div className="text-[15px]">{m.question}</div>
              <div className="mt-2 flex items-center justify-between text-xs">
                <span className="text-muted">YES {m.yesMult.toFixed(2)}x · NO {m.noMult.toFixed(2)}x</span>
                <span className={`rounded-md px-2 py-0.5 font-bold ${m.status === "open" ? "bg-win/20 text-win" : m.status === "locked" ? "bg-white/10 text-[#cfced6]" : m.outcome === "VOID" ? "bg-white/10 text-muted" : m.outcome === "YES" ? "bg-lilac/20 text-lilac" : "bg-win/20 text-win"}`}>
                  {m.status === "open" ? "Open" : m.status === "locked" ? "Locked" : m.outcome === "VOID" ? "Refunded" : `${m.outcome} landed`}
                </span>
              </div>
            </div>
          ))}
          {markets.length === 0 && <div className="text-sm text-muted">Nothing yet.</div>}
        </div>
      </div>
    </div>
  );
}
