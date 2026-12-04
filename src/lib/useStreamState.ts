"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { StreamState } from "./replay";

/** Polls the server's replay clock; `position` is interpolated locally between polls. */
export function useStreamState(id: string, every = 2000) {
  const [state, setState] = useState<StreamState | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [offset, setOffset] = useState(0); // serverNow - clientNow
  const router = useRouter();

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const r = await fetch(`/api/streams/${id}/state`, { cache: "no-store" });
        if (r.status === 401) { router.replace("/login"); return; }
        const j: StreamState = await r.json();
        if (alive) { setOffset(j.serverNow - Date.now()); setState(j); }
      } catch {}
    };
    load();
    const t = window.setInterval(load, every);
    const tick = window.setInterval(() => setNow(Date.now()), 250);
    return () => { alive = false; window.clearInterval(t); window.clearInterval(tick); };
  }, [id, every, router]);

  let position = state?.position ?? 0;
  if (state) {
    position = state.position + (now + offset - state.serverNow) / 1000;
    if (position >= state.duration) position -= state.duration;
  }
  return { state, position };
}
