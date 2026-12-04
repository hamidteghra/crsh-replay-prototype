"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { XP_PER_LEVEL, fmt, useDemo } from "@/lib/demo-store";

type Mission = { id: string; title: string; desc: string; xp: number; extra?: string; cta: string };
const DAILY: Mission[][] = [
  [{ id: "d-username", title: "Claim your username", desc: "Save a custom username.", xp: 50, cta: "Open profile" },
   { id: "d-pick3", title: "Make 3 replay picks", desc: "Lock 3 Quick picks on any stream.", xp: 60, cta: "Go to streams" }],
  [{ id: "d-discord", title: "Join the CRSH Discord", desc: "Join the CRSH Discord and run /connect.", xp: 150, extra: "+2 raffle entries", cta: "Join Discord" },
   { id: "d-watch", title: "Watch a replay for 5 minutes", desc: "Keep a stream open for 5 minutes.", xp: 40, cta: "Go to streams" }],
  [{ id: "d-avatar", title: "Set your profile picture", desc: "Save a custom profile picture.", xp: 50, cta: "Open profile" },
   { id: "d-claim", title: "Claim your daily ticket", desc: "Use the Daily free claim on Portfolio.", xp: 30, cta: "Open portfolio" }],
];
const WEEKLY: Mission[][] = [
  [{ id: "w-win5", title: "Win 5 replay picks", desc: "Land 5 winning Quick picks this week.", xp: 300, cta: "Go to streams" }],
  [{ id: "w-streams", title: "Try two different streams", desc: "Make a pick on two different streams.", xp: 200, cta: "Go to streams" }],
  [{ id: "w-streak", title: "3-day claim streak", desc: "Claim your daily ticket 3 days in a row.", xp: 250, cta: "Open portfolio" }],
];

function useCountdown() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t); }, []);
  const end = new Date(now); end.setHours(24, 0, 0, 0);
  const mins = Math.max(0, Math.floor((end.getTime() - now) / 60000));
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

function RewardRoad({ level }: { level: number }) {
  const rows = [[0, 1, 2, 3], [7, 6, 5, 4], [8, 9, 10, 11], [15, 14, 13, 12]];
  return (
    <div className="relative px-10 pb-8 pt-8">
      {/* dotted snake path */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 1000 900">
        <path d="M110 105 H890 Q960 105 960 200 Q960 330 890 330 H110 Q40 330 40 430 Q40 555 110 555 H890 Q960 555 960 650 Q960 780 890 780 H110" fill="none" stroke="#3a3a44" strokeWidth="2" strokeDasharray="2 7" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="relative grid grid-cols-4 gap-y-16">
        {rows.flat().map((n) => {
          const cur = n === level;
          const done = n < level;
          return (
            <div key={n} className="flex flex-col items-center">
              <div className={`mb-2 h-5 text-[16px] font-bold text-lime ${cur ? "" : "invisible"}`}>Level {n}</div>
              <div className={`flex h-[104px] w-[104px] items-center justify-center rounded-[22px] border-2 font-display text-[40px] font-extrabold ${cur ? "border-lime bg-[#0f0f12] text-[#d9d8e0] shadow-[0_0_0_4px_rgba(212,245,107,0.15)]" : done ? "border-[#4a3a78] bg-[#2a2140] text-lilac" : "border-[#2d2b36] bg-[linear-gradient(180deg,#2c2836,#1d1b24)] text-[#6b6878]"}`}>{n}</div>
              <div className="mt-3 text-[17px] text-[#b5b4be]">{n === 0 ? "Start" : `${fmt(n * XP_PER_LEVEL)} XP`}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Missions() {
  const { missionsDone, completeMission, rerolls, reroll, toast } = useDemo();
  const [tab, setTab] = useState<"Daily" | "Weekly">("Daily");
  const left = useCountdown();
  const slots = tab === "Daily" ? DAILY : WEEKLY;
  const list = slots.map((opts, i) => opts[(rerolls[`${tab}-${i}`] ?? 0) % opts.length]);
  const ready = list.filter((m) => missionsDone.includes(m.id)).length;
  return (
    <div className="overflow-hidden rounded-[24px] border border-[#26262c] bg-[#111114]">
      <div className="relative bg-[linear-gradient(135deg,#123a36_0%,#151d22_55%,#141417_100%)] px-6 pb-5 pt-6">
        <div className="dots pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-display text-[36px] font-extrabold leading-none">Today’s missions</h3>
            <div className="mt-2 text-[16px] text-[#cfced6]">Refreshes in {left}</div>
          </div>
          <img src="/img/target.png" alt="" className="h-[70px] w-[70px]" />
        </div>
        <div className="mt-5 grid grid-cols-2 rounded-xl bg-[#0d0d10] p-1.5">
          {(["Daily", "Weekly"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`rounded-lg py-3 font-display text-[19px] font-extrabold ${tab === t ? "bg-[#2a2838]" : "text-[#e4e3ea]"}`}>{t}</button>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between text-[15px] text-[#cfced6]">
          <span>{list.length} missions · {ready} claimed</span>
          <span className="flex gap-1"><span className="h-1.5 w-5 rounded bg-[#4a4a55]" /><span className="h-1.5 w-5 rounded bg-[#4a4a55]" /><span className="h-1.5 w-5 rounded bg-[#4a4a55]" /></span>
        </div>
        </div>
      </div>
      <div className="px-6">
        {list.map((m, i) => {
          const done = missionsDone.includes(m.id);
          return (
            <div key={m.id} className="border-b border-[#26262c] py-6 last:border-b-0">
              <div className="font-display text-[21px] font-extrabold">{m.title}</div>
              <div className="mt-1 text-[18px] text-[#d9d8e0]">{m.desc}</div>
              <div className="mt-1 text-[14px] text-[#a5a4ae]">Ends in {left}</div>
              <div className="mt-4 flex items-center justify-between">
                <div className="text-[16px] font-bold">+{m.xp} XP{m.extra && <div>{m.extra}</div>}</div>
                <button disabled={done} onClick={() => { completeMission(m.id, m.xp); toast(`Mission done · +${m.xp} XP (demo)`); }}
                  className="rounded-xl border border-[#3a3a44] bg-[#0d0d10] px-5 py-3.5 font-display text-[17px] font-extrabold disabled:border-lime/40 disabled:text-lime">{done ? "Claimed" : m.cta}</button>
              </div>
              {!done && <button onClick={() => reroll(`${tab}-${i}`)} className="mt-4 text-[19px] text-[#b9a5ff]">Reroll mission</button>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function RewardsView() {
  const { xp, level, toast } = useDemo();
  const [tab, setTab] = useState<"Levels" | "Daily Draw" | "Tournaments">("Levels");
  const into = xp % XP_PER_LEVEL;
  return (
    <div className="mx-auto max-w-[1660px] px-[22px] pb-24 pt-12">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-[76px] font-extrabold leading-none tracking-[-0.04em]">Rewards</h1>
        <div className="flex rounded-2xl border border-[#26262c] bg-[#111114] p-1.5">
          {(["Levels", "Daily Draw", "Tournaments"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`rounded-xl px-7 py-3.5 font-display text-[19px] font-extrabold ${tab === t ? "bg-[#2a2838]" : "text-[#e4e3ea]"}`}>{t}</button>
          ))}
        </div>
      </div>

      {tab !== "Levels" ? (
        <div className="mt-10 rounded-[28px] border border-dashed border-[#3a3a44] bg-[#111114] p-16 text-center">
          <div className="font-display text-[36px] font-extrabold">{tab}</div>
          <p className="mt-3 text-[19px] text-muted">Placeholder. Send a screenshot of this tab and it will be built to match.</p>
        </div>
      ) : (
        <>
          <div className="relative mt-10 h-[390px] overflow-hidden rounded-[28px] border border-[#5b3a8e] bg-[linear-gradient(100deg,#2a1745_0%,#3d2366_45%,#6a43a8_100%)]">
            <div className="absolute inset-0 bg-[repeating-linear-gradient(-60deg,transparent_0_60px,rgba(255,255,255,0.03)_60px_64px)]" />
            <div className="dots absolute inset-y-0 right-0 w-1/2 opacity-60" />
            <div className="relative px-14 pt-16">
              <div className="font-display text-[96px] font-extrabold leading-none tracking-[-0.04em]">Level <span className="text-lime">{level}</span></div>
              <div className="mt-8 h-[12px] w-[532px] overflow-hidden rounded-full bg-[#1a1028]/80 ring-1 ring-white/10">
                <div className="h-full rounded-full bg-lime" style={{ width: `${(into / XP_PER_LEVEL) * 100}%` }} />
              </div>
              <div className="mt-3 flex w-[532px] justify-between text-[18px]">
                <b>{fmt(into)} / {fmt(XP_PER_LEVEL)} XP</b><span>{fmt(XP_PER_LEVEL - into)} XP to level {level + 1}</span>
              </div>
              <button onClick={() => level > 0 && toast("Level rewards are demo only")} className={`mt-7 rounded-xl px-6 py-4 font-display text-[18px] font-extrabold ${level > 0 ? "bg-lime text-black" : "bg-white/10 text-white/40"}`}>
                {level > 0 ? `Open level ${level} chest` : "No rewards ready"}
              </button>
            </div>
            <img src="/img/chest.png" alt="" className="absolute right-[120px] top-0 h-full w-auto [mask-image:radial-gradient(closest-side,black_72%,transparent_100%)]" />
          </div>

          <div className="mt-9 grid grid-cols-[minmax(0,985px)_minmax(0,1fr)] items-start gap-9">
            <div className="rounded-[24px] border border-[#26262c] bg-[#111114]">
              <div className="flex items-center justify-between border-b border-[#26262c] px-7 py-6">
                <h3 className="font-display text-[34px] font-extrabold">Reward road</h3>
                <div className="flex gap-5 text-[17px] text-[#b9a5ff]">
                  <button onClick={() => document.getElementById(`lvl-${level}`)?.scrollIntoView()}>Your level</button>
                  <button onClick={() => toast("Earn XP from replay picks (+10), wins (+25) and missions. 400 XP per level.")}>How it works</button>
                </div>
              </div>
              <div className="dots"><RewardRoad level={Math.min(level, 15)} /></div>
            </div>
            <Missions />
          </div>
        </>
      )}
    </div>
  );
}
