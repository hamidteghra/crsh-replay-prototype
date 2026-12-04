"use client";
import type { PublicTicker } from "@/lib/replay";
import { Coin, Ticket } from "../Coin";

const COLORS = ["#7c5cff", "#e5c233", "#4fbf8f", "#e2577b", "#3fa7e0", "#9b7b5a", "#c86bdf", "#56c15a"];
const SEED: PublicTicker[] = [
  { id: "s1", name: "nova_k", side: "NO", amount: "4.91", currency: "ticket" },
  { id: "s2", name: "mintyfox", side: "YES", amount: "41.04", currency: "ticket" },
  { id: "s3", name: "zeroping", side: "YES", amount: "1.04", currency: "ticket" },
  { id: "s4", name: "drift_ace", side: "NO", amount: "9.8k", currency: "coin" },
  { id: "s5", name: "kaito77", side: "NO", amount: "1.89", currency: "ticket" },
  { id: "s6", name: "lunarbyte", side: "NO", amount: "11.76k", currency: "coin" },
];

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-full font-display font-extrabold text-black"
      style={{ width: size, height: size, background: COLORS[h % COLORS.length], fontSize: size * 0.42 }}>
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}

export function Ticker({ items }: { items: PublicTicker[] }) {
  const list = items.length >= 4 ? items : SEED;
  const row = [...list, ...list];
  return (
    <div className="relative h-[66px] overflow-hidden border-b border-[#1d1d22] bg-[#0e0e10]">
      <div className="animate-ticker flex h-full w-max items-center">
        {row.map((t, i) => (
          <div key={t.id + i} className="flex items-center gap-2.5 px-6">
            <Avatar name={t.name} size={40} />
            <span className="font-display text-[21px] font-extrabold">{t.name}</span>
            <span className="text-[21px] text-[#9b9aa6]">called {t.side}</span>
            <span className="font-display text-[21px] font-extrabold text-win">+{t.amount}</span>
            {t.currency === "coin" ? <Coin className="h-7 w-7" /> : <Ticket className="h-7 w-7" />}
          </div>
        ))}
      </div>
    </div>
  );
}
