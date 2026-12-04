"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";

export function LoginForm({ next }: { next: string }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const r = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) });
    if (r.ok) {
      window.location.replace(next);
      return;
    }
    const j = await r.json().catch(() => ({}));
    setErr(j.error ?? "Something went wrong");
    setBusy(false);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_top,#2a1650_0%,#000_60%)] p-6">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl border border-line bg-[#111114]/90 p-8 shadow-2xl">
        <img src="/img/logo.png" alt="crsh" className="h-10 w-auto" />
        <h1 className="mt-6 font-display text-3xl font-extrabold">Private preview</h1>
        <p className="mt-2 text-sm text-muted">Replay prototype with play money only. Enter the password to continue.</p>
        <input type="password" autoFocus value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Password"
          className="mt-6 w-full rounded-2xl border border-line bg-[#1a1a1f] px-4 py-3.5 text-base outline-none focus:border-violet-2" />
        {err && <p className="mt-3 text-sm text-[#ff8a8a]">{err}</p>}
        <button disabled={busy || !pw} className="mt-5 w-full rounded-2xl bg-violet py-3.5 font-display text-lg font-extrabold disabled:opacity-50">
          {busy ? "Checking…" : "Enter"}
        </button>
        <p className="mt-5 text-center text-[11px] font-semibold tracking-wide text-[#8d84ab]">DEMO · REPLAY · PLAY MONEY</p>
      </form>
    </div>
  );
}
