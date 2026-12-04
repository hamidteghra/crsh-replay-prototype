"use client";
import { useState } from "react";
import { Coin } from "./Coin";
import { IconClose } from "./icons";
import { fmt, useDemo } from "@/lib/demo-store";

export function AddCoinsModal({ onClose }: { onClose: () => void }) {
  const { addCoins, toast } = useDemo();
  const [amt, setAmt] = useState("10000");
  const n = Math.floor(Number(amt.replace(/,/g, "")));
  const valid = Number.isFinite(n) && n >= 1 && n <= 10_000_000;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="animate-fadein w-full max-w-sm rounded-3xl border border-line bg-[#141417] p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-extrabold">Add play coins</h3>
          <button onClick={onClose} className="text-muted hover:text-white"><IconClose className="h-5 w-5" /></button>
        </div>
        <p className="mt-1 text-sm text-muted">Demo only. No payment, no real value.</p>
        <div className="mt-5 flex items-center gap-2 rounded-2xl bg-[#1d1d22] px-4 py-3">
          <Coin className="h-6 w-6" />
          <input value={amt} onChange={(e) => setAmt(e.target.value)} inputMode="numeric" className="w-full bg-transparent font-display text-2xl font-extrabold outline-none" />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {[1000, 10000, 100000].map((p) => (
            <button key={p} onClick={() => setAmt(String(p))} className="rounded-xl bg-[#1d1d22] py-2 text-sm font-bold hover:bg-[#26262c]">{p >= 1000 ? p / 1000 + "k" : p}</button>
          ))}
        </div>
        <button disabled={!valid} onClick={() => { addCoins(n); toast(`Added ${fmt(n)} play coins`); onClose(); }}
          className="mt-5 w-full rounded-2xl bg-lime py-3.5 font-display text-lg font-extrabold text-black disabled:opacity-40">
          Add {valid ? fmt(n) : ""} play coins
        </button>
      </div>
    </div>
  );
}
