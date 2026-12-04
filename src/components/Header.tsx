"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Coin } from "./Coin";
import { IconChevronDown, IconGift, IconScreen, IconWallet } from "./icons";
import { XP_PER_LEVEL, fmt, useDemo } from "@/lib/demo-store";
import { AddCoinsModal } from "./AddCoinsModal";

const NAV = [
  { href: "/", label: "Streams", Icon: IconScreen },
  { href: "/portfolio", label: "Portfolio", Icon: IconWallet },
  { href: "/rewards", label: "Rewards", Icon: IconGift },
];

export function Header() {
  const path = usePathname();
  const router = useRouter();
  const { coins, xp, level, reset, toast } = useDemo();
  const [menu, setMenu] = useState<null | "coins" | "me">(null);
  const [adding, setAdding] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const icons = path !== "/";
  const segs = 16;
  const filled = Math.round(((xp % XP_PER_LEVEL) / XP_PER_LEVEL) * segs);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setMenu(null); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-ink">
      <div className="mx-auto flex h-[100px] items-center px-12">
        <Link href="/" className="shrink-0"><img src="/img/logo.png" alt="crsh" className="h-[50px] w-auto" /></Link>
        <nav className="absolute left-1/2 flex -translate-x-1/2 items-center gap-1">
          {NAV.map(({ href, label, Icon }) => {
            const active = href === "/" ? path === "/" : path.startsWith(href);
            return (
              <Link key={href} href={href}
                className={`flex items-center gap-3 rounded-2xl px-7 py-4 text-[22px] font-medium transition ${active ? "bg-[#1e1e23] text-white" : "text-[#c9c8d1] hover:text-white"}`}>
                {icons && <Icon className="h-[24px] w-[24px]" />}{label}
              </Link>
            );
          })}
        </nav>
        <div ref={ref} className="ml-auto flex items-center gap-2.5">
          <div className="relative">
            <button onClick={() => setMenu(menu === "coins" ? null : "coins")} className="flex items-center gap-2.5 rounded-full bg-[#161619] py-3 pl-3.5 pr-5">
              <Coin className="h-9 w-9" />
              <span className="font-display text-[26px] font-extrabold">{fmt(coins)}</span>
              {icons && <span className="text-[15px] font-semibold tracking-wide text-[#c9c8d1]">COINS</span>}
              <IconChevronDown className="h-5 w-5 text-[#c9c8d1]" />
            </button>
            {menu === "coins" && (
              <div className="animate-fadein absolute right-0 top-16 w-72 rounded-2xl border border-line bg-[#141417] p-2 shadow-2xl">
                <div className="px-3 py-2 text-sm text-muted">Play coins only. No real value.</div>
                <button onClick={() => { setAdding(true); setMenu(null); }} className="w-full rounded-xl px-3 py-2.5 text-left text-[17px] font-semibold hover:bg-white/5">Add play coins</button>
                <Link href="/portfolio" onClick={() => setMenu(null)} className="block rounded-xl px-3 py-2.5 text-[17px] font-semibold hover:bg-white/5">Portfolio</Link>
              </div>
            )}
          </div>
          <Link href="/rewards" className="hidden items-center gap-3 rounded-full bg-[#161619] px-5 py-4 md:flex">
            <span className="font-display text-[20px] font-extrabold text-lilac">LVL {level}</span>
            <span className="flex gap-[3px]">
              {Array.from({ length: segs }).map((_, i) => (
                <span key={i} className={`h-[24px] w-[8px] rounded-[2px] ${i < filled ? "bg-lilac" : "bg-[#2c2b33]"}`} />
              ))}
            </span>
          </Link>
          <div className="relative">
            <button onClick={() => setMenu(menu === "me" ? null : "me")} className="rounded-full ring-2 ring-[#a78bfa]/70">
              <img src="/img/avatar.png" alt="Profile" className="h-[66px] w-[66px] rounded-full" />
            </button>
            {menu === "me" && (
              <div className="animate-fadein absolute right-0 top-20 w-72 rounded-2xl border border-line bg-[#141417] p-2 shadow-2xl">
                <div className="px-3 py-2 text-sm text-muted">Demo player · data stays in this browser</div>
                <button onClick={() => { if (confirmReset()) { reset(); toast("Demo wallet reset"); } setMenu(null); }} className="w-full rounded-xl px-3 py-2.5 text-left text-[17px] font-semibold hover:bg-white/5">Reset demo wallet</button>
                <button onClick={async () => { await fetch("/api/logout", { method: "POST" }); router.replace("/login"); }} className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-[#ff8a8a] hover:bg-white/5">Lock (sign out)</button>
              </div>
            )}
          </div>
        </div>
      </div>
      <DemoStrip />
      {adding && <AddCoinsModal onClose={() => setAdding(false)} />}
    </header>
  );
}

function confirmReset() {
  return typeof window !== "undefined" && window.confirm("Reset play coins, picks and XP for this demo?");
}

export function DemoStrip() {
  return (
    <div className="flex h-10 items-center justify-center gap-3 border-y border-[#2b2340] bg-[#140f22] text-[16px] font-semibold tracking-wide text-lilac">
      <span className="rounded bg-lilac px-2 py-[2px] text-[13px] font-extrabold text-[#1b1130]">DEMO</span>
      <span>REPLAY · PLAY MONEY</span>
      <span className="hidden text-[#8d84ab] sm:inline">· Recorded broadcasts shown 2–24h after they aired. Nothing here uses real money.</span>
    </div>
  );
}
