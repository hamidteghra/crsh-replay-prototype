"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useMemo, useState } from "react";
import { fmt, todayKey, useDemo, type LedgerRow } from "@/lib/demo-store";
import { Coin, Ticket } from "../Coin";
import { AddCoinsModal } from "../AddCoinsModal";
import { IconCart, IconChevron, IconChevronDown, IconDownload, IconGift, IconHelp, IconInfo, IconSearch, IconSwap, IconWallet, IconArrowRight } from "../icons";

const TABS = ["All entries", "Deposits", "Withdrawals", "Bonuses", "Referrals"] as const;
type Tab = (typeof TABS)[number];

function Dropdown<T extends string>({ value, options, onChange }: { value: T; options: readonly T[]; onChange: (v: T) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} className="flex h-[60px] items-center gap-3 rounded-xl bg-[#1a1a1f] px-5 text-[19px] text-[#e4e3ea]">
        {value}<IconChevronDown className="h-5 w-5" />
      </button>
      {open && (
        <div className="animate-fadein absolute right-0 top-[66px] z-20 min-w-full rounded-xl border border-line bg-[#141417] p-1.5">
          {options.map((o) => (
            <button key={o} onClick={() => { onChange(o); setOpen(false); }} className={`block w-full whitespace-nowrap rounded-lg px-4 py-2.5 text-left text-[17px] hover:bg-white/5 ${o === value ? "text-lilac" : ""}`}>{o}</button>
          ))}
        </div>
      )}
    </div>
  );
}

function DailyClaim() {
  const { claims, claimDaily, toast } = useDemo();
  const today = todayKey();
  const claimed = claims.includes(today);
  const days = [-2, -1, 0, 1, 2].map((d) => {
    const dt = new Date(); dt.setDate(dt.getDate() + d);
    return { d, date: dt, label: d === 0 ? "Today" : d === -1 ? "Yesterday" : d === 1 ? "Tomorrow" : dt.toLocaleDateString("en-US", { weekday: "long" }) };
  });
  return (
    <div className="mt-6 overflow-hidden rounded-[28px] bg-[radial-gradient(ellipse_at_50%_55%,#3a2560_0%,#1a1424_55%,#141417_100%)] px-7 pb-8 pt-7">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-[27px] font-extrabold">Daily free claim</h3>
        <span className="flex items-center gap-2 rounded-xl bg-[#3a2716] px-3.5 py-2 text-[16px] font-bold text-[#ffa53a]"><IconGift className="h-4 w-4" />Daily TICKET</span>
      </div>
      <div className="relative mx-auto mt-10 flex h-[250px] items-center justify-center">
        {days.map(({ d, date, label }) => {
          const center = d === 0;
          const abs = Math.abs(d);
          const x = d * (abs === 1 ? 118 : 104);
          return (
            <div key={d} className={`absolute flex flex-col items-center rounded-[18px] border-2 ${center ? "z-30 h-[238px] w-[172px] border-lime bg-[linear-gradient(180deg,#3b2466,#5a3a8e)] shadow-[0_0_40px_rgba(212,245,107,0.35)]" : abs === 1 ? "z-20 h-[220px] w-[160px] border-[#2a2a30] bg-[#1d1d22]" : "z-10 h-[190px] w-[140px] border-[#222] bg-[#18181c] opacity-70"}`}
              style={{ transform: `translateX(${x}px)` }}>
              <div className={`mt-4 self-start pl-4 text-[17px] font-bold ${center ? "text-white" : "text-[#9b9aa6]"}`}>{abs === 1 && d === 1 ? "orrow" : label}</div>
              <img src="/img/claim-today.png" alt="" className={`mt-2 w-[118px] ${center ? "" : d > 0 ? "opacity-60 hue-rotate-[70deg] saturate-50" : "opacity-40 grayscale"}`} />
              {center ? (
                <>
                  <div className="mt-1 flex items-center gap-1.5 font-display text-[22px] font-extrabold">0.05 <Ticket className="h-5 w-5" /></div>
                  <div className="text-[16px] font-bold text-lime">{claimed ? "Claimed" : "Tap to claim"}</div>
                </>
              ) : (
                <>
                  <div className="mt-1 font-display text-[19px] font-extrabold text-[#bdbcc6]">{date.getDate()} {date.toLocaleDateString("en-US", { month: "short" })}</div>
                  <div className="text-[14px] text-[#8a8994]">{d < 0 ? "Past day" : "Upcoming"}</div>
                </>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-8 text-center">
        <div className="font-display text-[22px] font-extrabold">Today · {claimed ? "claimed" : "ready now"}</div>
        <div className="mt-1 flex items-center justify-center gap-2 text-[18px] text-[#cfced6]"><IconGift className="h-4 w-4 text-[#ffa53a]" />0.05 TICKET</div>
      </div>
      <button disabled={claimed} onClick={() => { if (claimDaily()) toast("Claimed 0.05 demo tickets"); }}
        className="mt-7 flex h-[62px] w-full items-center justify-center gap-3 rounded-xl bg-lime font-display text-[22px] font-extrabold text-black disabled:opacity-50">
        {claimed ? "Come back tomorrow" : <>Claim <span className="flex items-center gap-1 rounded-full bg-black/10 px-3 py-0.5 text-[18px]">0.05 <Ticket className="h-5 w-5" /></span></>}
      </button>
      <button onClick={() => toast("One free demo ticket claim per day. No cash value.")} className="mx-auto mt-6 flex items-center gap-2 text-[18px] text-[#cfced6]">How daily claims work <IconArrowRight className="h-4 w-4 text-lilac" /></button>
    </div>
  );
}

function Row({ icon, title, right, children }: { icon?: React.ReactNode; title: string; right?: React.ReactNode; children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-[18px] border border-[#26262c] bg-[#111114]">
      <button onClick={() => setOpen((o) => !o)} className="flex h-[70px] w-full items-center gap-4 px-6">
        {icon}
        <span className={icon ? "text-[19px] text-[#e4e3ea]" : "font-display text-[23px] font-extrabold"}>{title}</span>
        <span className="ml-auto flex items-center gap-3">{right}<IconChevron className={`h-6 w-6 transition ${open ? "rotate-90" : ""}`} /></span>
      </button>
      {open && <div className="animate-fadein border-t border-[#26262c] px-6 py-5 text-[17px] text-[#cfced6]">{children}</div>}
    </div>
  );
}

function Sparkline({ ledger, coins }: { ledger: LedgerRow[]; coins: number }) {
  const pts = useMemo(() => {
    const rows = ledger.filter((r) => r.currency === "coin");
    const vals = [coins];
    let v = coins;
    for (const r of rows) { v -= r.amount; vals.push(v); }
    return vals.reverse().slice(-40);
  }, [ledger, coins]);
  if (pts.length < 2) return <div>Make a few replay picks to see your play-coin balance over time.</div>;
  const max = Math.max(...pts), min = Math.min(...pts), W = 1500, H = 140;
  const d = pts.map((p, i) => `${(i / (pts.length - 1)) * W},${H - ((p - min) / (max - min || 1)) * (H - 10) - 5}`).join(" ");
  return <svg viewBox={`0 0 ${W} ${H}`} className="h-[140px] w-full"><polyline points={d} fill="none" stroke="#c9b6ff" strokeWidth="3" /></svg>;
}

export function PortfolioView() {
  const { coins, tickets, ledger, picks, toast } = useDemo();
  const [tab, setTab] = useState<Tab>("All entries");
  const [q, setQ] = useState("");
  const [cur, setCur] = useState<"All currencies" | "Coins" | "Tickets">("All currencies");
  const [time, setTime] = useState<"All time" | "Last 24 hours" | "Last 7 days">("All time");
  const [res, setRes] = useState<"All results" | "Won" | "Lost" | "Refunded" | "Pending">("All results");
  const [adding, setAdding] = useState(false);
  const [now] = useState(() => Date.now());

  const rows = useMemo(() => {
    const since = time === "Last 24 hours" ? now - 864e5 : time === "Last 7 days" ? now - 7 * 864e5 : 0;
    if (tab === "All entries") {
      return picks.filter((p) => p.placedAt >= since && (cur !== "Tickets") && p.question.toLowerCase().includes(q.toLowerCase()) &&
        (res === "All results" || (res === "Won" && p.result === "WIN") || (res === "Lost" && p.result === "LOSS") || (res === "Refunded" && p.result === "VOID") || (res === "Pending" && !p.result)))
        .map((p) => ({ id: p.key, title: p.question, sub: `${p.side} · ${p.mult.toFixed(2)}x · ${new Date(p.placedAt).toLocaleString()}`, amount: p.result ? (p.payout ?? 0) - p.amount : -p.amount, status: p.result ?? "PENDING", currency: "coin" as const }));
    }
    const kind = tab === "Deposits" ? "deposit" : tab === "Bonuses" ? "bonus" : null;
    return ledger.filter((l) => kind && l.kind === kind && l.at >= since && l.label.toLowerCase().includes(q.toLowerCase()) && (cur === "All currencies" || (cur === "Coins") === (l.currency === "coin")))
      .map((l) => ({ id: l.id, title: l.label, sub: new Date(l.at).toLocaleString(), amount: l.amount, status: "DONE", currency: l.currency }));
  }, [tab, picks, ledger, q, cur, time, res, now]);

  const exportCsv = () => {
    const lines = ["DEMO REPLAY - PLAY MONEY - NOT REAL RESULTS", "entry,detail,amount,currency,status", ...rows.map((r) => `"${r.title.replace(/"/g, "'")}","${r.sub}",${r.amount},${r.currency},${r.status}`)];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
    a.download = "crsh-demo-replay-entries.csv";
    a.click();
  };

  const settled = picks.filter((p) => p.result);

  return (
    <div className="mx-auto max-w-[1660px] px-[22px] pb-24 pt-10">
      <div className="flex items-end justify-between">
        <h1 className="font-display text-[82px] font-extrabold leading-none tracking-[-0.04em]">Portfolio</h1>
        <button onClick={() => toast("Play coins are for fun only. Picks settle when the replay reaches the result.")} className="mb-4 mr-4 flex items-center gap-2 font-display text-[19px] font-extrabold text-[#cfced6]"><IconHelp className="h-6 w-6" />How it works</button>
      </div>

      <div className="mt-10 grid grid-cols-[545px_minmax(0,1fr)] gap-7">
        <div>
          <div className="relative overflow-hidden rounded-[28px] bg-[linear-gradient(135deg,#2f1f52_0%,#4a2f78_60%,#5b3a8e_100%)]">
            <div className="dots pointer-events-none absolute inset-x-0 bottom-0 top-[150px] opacity-60" />
            <div className="relative bg-[linear-gradient(135deg,#2f1f52,#3e2868)] px-8 pb-7 pt-7">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[21px] text-[#e4e3ea]">Coins <IconInfo className="h-5 w-5" /></span>
                <span className="rounded-lg bg-[#4a3424] px-2.5 py-1 text-[16px] font-bold text-[#f3b76b]">For fun play</span>
              </div>
              <div className="mt-1 flex items-center gap-4 font-display text-[54px] font-extrabold">{fmt(coins)} <Coin className="h-11 w-11" /></div>
            </div>
            <div className="relative border-t border-white/10 px-8 pb-8 pt-7">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[21px] text-[#e4e3ea]">Tickets <IconInfo className="h-5 w-5" /></span>
                <span className="text-[17px] text-[#cfced6]">No cash value</span>
              </div>
              <div className="mt-2 flex items-center gap-4 font-display font-extrabold">
                <span className="text-[54px]">{Math.floor(tickets)}<span className="text-[38px]">.{tickets.toFixed(2).split(".")[1]}</span></span>
                <Ticket className="h-14 w-14" />
              </div>
              <div className="mt-4 flex justify-between text-[18px] text-[#d9d8e0]">
                <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-[2px] bg-lime" />Redeemable <b className="font-display text-white">0.00</b></span>
                <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-[2px] bg-[#9b7dff]" />In playthrough <b className="font-display text-white">{tickets.toFixed(2)}</b></span>
              </div>
              <div className="mt-7 grid grid-cols-2 gap-3.5">
                <button onClick={() => setAdding(true)} className="flex h-[66px] items-center justify-center gap-3 rounded-xl bg-lime font-display text-[22px] font-extrabold text-black"><IconCart className="h-6 w-6" />Buy coins</button>
                <button onClick={() => toast("Redeem is turned off in the demo")} className="flex h-[66px] items-center justify-center gap-3 rounded-xl bg-white font-display text-[22px] font-extrabold text-black"><IconSwap className="h-6 w-6" />Redeem</button>
              </div>
            </div>
          </div>
          <DailyClaim />
        </div>

        <div className="self-start rounded-[28px] bg-[#111114] p-5">
          <div className="inline-flex rounded-2xl bg-[#18181c] p-1.5">
            {TABS.map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`rounded-xl px-7 py-3.5 font-display text-[20px] font-extrabold ${tab === t ? "bg-[#2a2838] text-white" : "text-[#d9d8e0]"}`}>{t}</button>
            ))}
          </div>
          <div className="mt-6 flex items-center gap-3">
            <div className="flex h-[60px] flex-1 items-center gap-3 rounded-xl bg-[#1a1a1f] px-4">
              <IconSearch className="h-6 w-6 text-[#cfced6]" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or ID" className="w-full bg-transparent text-[19px] outline-none placeholder:text-[#a5a4ae]" />
            </div>
            <Dropdown value={cur} options={["All currencies", "Coins", "Tickets"] as const} onChange={setCur} />
            <Dropdown value={time} options={["All time", "Last 24 hours", "Last 7 days"] as const} onChange={setTime} />
            <Dropdown value={res} options={["All results", "Won", "Lost", "Refunded", "Pending"] as const} onChange={setRes} />
            <button onClick={exportCsv} disabled={!rows.length} className="flex items-center gap-2 px-3 font-display text-[19px] font-extrabold text-[#8a8994] enabled:text-[#cfced6]"><IconDownload className="h-5 w-5" />Export</button>
          </div>
          <div className="mt-8 space-y-2">
            {rows.length === 0 && <div className="rounded-xl bg-[#18181c] px-5 py-6 text-[19px] text-[#e4e3ea]">No entries yet</div>}
            {rows.map((r) => (
              <div key={r.id} className="flex items-center gap-4 rounded-xl bg-[#18181c] px-5 py-4">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[18px]">{r.title}</div>
                  <div className="text-[14px] text-muted">{r.sub}</div>
                </div>
                <span className={`rounded-md px-2 py-0.5 text-[13px] font-bold ${r.status === "WIN" ? "bg-win/15 text-win" : r.status === "LOSS" ? "bg-[#ff7a7a]/15 text-[#ff7a7a]" : "bg-white/10 text-[#cfced6]"}`}>{r.status === "VOID" ? "REFUNDED" : r.status}</span>
                <span className={`flex w-[130px] items-center justify-end gap-1.5 font-display text-[19px] font-extrabold ${r.amount >= 0 ? "text-win" : "text-[#ff7a7a]"}`}>
                  {r.amount >= 0 ? "+" : "−"}{fmt(Math.abs(r.amount))}{r.currency === "coin" ? <Coin className="h-5 w-5" /> : <Ticket className="h-5 w-5" />}
                </span>
              </div>
            ))}
          </div>
          <button onClick={() => setTab("Deposits")} className="mt-8 flex items-center gap-2 pb-3 text-[19px] text-[#b9a5ff]">Transactions <IconChevron className="h-5 w-5" /></button>
        </div>
      </div>

      <div className="mt-8 space-y-3">
        <Row icon={<IconWallet className="h-6 w-6 text-[#cfced6]" />} title="USDC wallet" right={<span className="font-display text-[20px] font-extrabold text-[#8a8994]">Not in demo</span>}>
          Real-money wallets are switched off in this replay prototype.
        </Row>
        <Row title="Balance trends"><Sparkline ledger={ledger} coins={coins} /></Row>
        <Row title="Offers and rewards">Daily free claim and level rewards are on the <Link href="/rewards" className="text-lilac underline">Rewards</Link> page. Offers are not part of the demo.</Row>
        <Row title="Earlier activity and payouts">
          {settled.length === 0 ? "No settled picks yet." : (
            <ul className="space-y-1.5">{settled.slice(0, 10).map((p) => <li key={p.key}>{p.result === "WIN" ? "Won" : p.result === "LOSS" ? "Lost" : "Refunded"} · {p.question} · {fmt(p.amount)} coins</li>)}</ul>
          )}
        </Row>
      </div>
      <Link href="/" className="mt-7 inline-flex items-center gap-2 text-[19px] text-[#b9a5ff] underline underline-offset-4">Market activity <IconChevron className="h-5 w-5" /></Link>
      {adding && <AddCoinsModal onClose={() => setAdding(false)} />}
    </div>
  );
}
