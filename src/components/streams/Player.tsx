"use client";
import { useEffect, useRef, useState } from "react";
import type { PublicStream } from "@/lib/streams";
import { IconChevronUp, IconVolume } from "../icons";

const REACTIONS = ["🔥", "🌀", "👏"];

export function Player({ stream, position, available, viewers }: {
  stream: PublicStream; position: number; available: boolean; viewers: number;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [floats, setFloats] = useState<{ id: number; e: string; x: number }[]>([]);
  const [trayOpen, setTrayOpen] = useState(true);
  const posRef = useRef(position);
  const seq = useRef(0);
  useEffect(() => { posRef.current = position; }, [position]);

  // Attach source (MP4 directly, HLS via hls.js where the browser lacks native HLS).
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    let hls: { destroy(): void } | null = null;
    const seekAndPlay = () => {
      try { v.currentTime = posRef.current; } catch {}
      v.play().catch(() => {});
    };
    v.addEventListener("loadedmetadata", seekAndPlay, { once: true });
    if (stream.video.type === "hls" && !v.canPlayType("application/vnd.apple.mpegurl")) {
      import("hls.js").then(({ default: Hls }) => {
        const h = new Hls();
        h.loadSource(stream.video.src);
        h.attachMedia(v);
        hls = h;
      });
    } else {
      v.src = stream.video.src;
    }
    return () => { hls?.destroy(); v.removeAttribute("src"); v.load(); };
  }, [stream.video.src, stream.video.type]);

  // Keep the player locked to the shared replay clock (everyone sees the same moment).
  useEffect(() => {
    const t = window.setInterval(() => {
      const v = video.current;
      if (!v || v.readyState < 1) return;
      const drift = Math.abs(v.currentTime - posRef.current);
      if (drift > 2.5 && drift < stream.video.duration - 2.5) v.currentTime = posRef.current;
      if (v.paused) v.play().catch(() => {});
    }, 1000);
    return () => window.clearInterval(t);
  }, [stream.video.duration]);

  const react = (e: string) => {
    const id = ++seq.current;
    setFloats((f) => [...f, { id, e, x: ((id * 37) % 60) - 30 }]);
    window.setTimeout(() => setFloats((f) => f.filter((x) => x.id !== id)), 1500);
  };


  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-[18px] bg-[#0b0b0d]">
      <video ref={video} muted={muted} playsInline loop={stream.loop} className="h-full w-full object-cover" />
      {!available && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 text-center">
          <div><div className="font-display text-2xl font-extrabold">Starting soon</div><div className="mt-1 text-sm text-muted">This broadcast replays {stream.delayHours}h after it aired.</div></div>
        </div>
      )}
      {/* top-left: source + game */}
      <div className="pointer-events-none absolute left-7 top-6">
        <div className="flex items-center gap-3">
          <span className="font-display text-[30px] font-extrabold leading-none tracking-tight text-[#53fc18]" style={{ fontStretch: "condensed" }}>REPLAY</span>
          <span className="h-7 w-px bg-white/40" />
          <span className="text-[19px] font-bold uppercase tracking-wide text-[#53fc18]">{stream.game}</span>
        </div>
        <div className="mt-2 text-[16px] font-medium text-white drop-shadow">{stream.overlayTitle}</div>
      </div>
      {/* top-right: streamer */}
      <div className="pointer-events-none absolute right-7 top-5 text-right">
        <div className="flex items-center justify-end gap-2.5">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#222] text-sm font-bold ring-1 ring-white/20">{stream.streamer.slice(0, 1).toUpperCase()}</span>
          <span className="text-[18px] font-bold text-white drop-shadow">{stream.streamer}</span>
          <span className="rounded-[3px] bg-[#53fc18] px-1.5 py-0.5 text-[13px] font-extrabold text-black">−{stream.delayHours}H</span>
        </div>
        <div className="mt-1 text-[16px] font-bold text-[#53fc18] drop-shadow">{Math.max(1, Math.round(viewers * 0.79))} watching</div>
      </div>
      {/* bottom-left: crowd sticker */}
      <div className="pointer-events-none absolute bottom-6 left-7 flex items-end gap-3">
        <div className="-rotate-2">
          <div className="inline-block -skew-x-6 bg-sun px-2.5 py-0.5 text-[13px] font-extrabold tracking-wide text-black">CROWD</div>
          <div className="mt-[-2px] -skew-x-6 bg-black/85 px-2.5 py-1 font-display text-[26px] font-extrabold leading-none text-white">{viewers} WATCHING</div>
        </div>
        <div className="mb-1 flex items-center gap-1.5 text-[15px] font-bold text-white"><span className="h-2 w-2 rounded-full bg-white" />REPLAY · aired {stream.delayHours}h ago</div>
      </div>
      {/* bottom-right: original link + reactions */}
      <div className="absolute bottom-[76px] right-5">
        <a href={stream.kickUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-lg bg-black/75 px-3 py-2 text-[15px] font-semibold text-white hover:bg-black">
          <span className="rounded border border-white/80 px-1 text-[11px] font-extrabold">HD</span>Watch the original on Kick
        </a>
      </div>
      <div className="absolute bottom-4 right-5 flex items-center gap-1 rounded-full bg-black/80 p-1.5 pr-3">
        <button onClick={() => setTrayOpen((o) => !o)} className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1d1d22]">
          <IconChevronUp className={`h-5 w-5 transition ${trayOpen ? "" : "rotate-180"}`} />
        </button>
        {trayOpen && REACTIONS.map((e) => (
          <button key={e} onClick={() => react(e)} className="px-1.5 text-[24px] transition hover:scale-125">{e}</button>
        ))}
      </div>
      <button onClick={() => setMuted((m) => !m)} className="absolute bottom-4 left-auto right-[232px] flex h-12 w-12 items-center justify-center rounded-full bg-black/70 hover:bg-black" title={muted ? "Unmute" : "Mute"}>
        <IconVolume muted={muted} className="h-5 w-5" />
      </button>
      {floats.map((f) => (
        <span key={f.id} className="animate-floatup pointer-events-none absolute bottom-16 right-20 text-3xl" style={{ marginRight: f.x }}>{f.e}</span>
      ))}
    </div>
  );
}
