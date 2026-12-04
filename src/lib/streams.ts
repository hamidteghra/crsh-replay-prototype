// MOCK DATA. Stream config and market timelines for the replay prototype.
// Replace `video` with a licensed recording (Cloudflare Stream HLS URL or MP4) and
// `timeline` with markets exported from CRSH for that broadcast.

export type Outcome = "YES" | "NO" | "VOID";

export interface MarketEvent {
  id: string;
  kind: "quick" | "pool";
  question: string;
  yesMult: number;
  noMult: number;
  openAt: number; // seconds from start of recording
  closeAt: number;
  resolveAt: number;
  outcome: Outcome; // server only, never sent before resolveAt
  calls: number; // how many demo players "called it"
}

export interface ChatEvent {
  at: number;
  name: string;
  text: string;
  host?: boolean;
}

export interface StreamConfig {
  id: string;
  handle: string;
  displayName: string;
  streamer: string; // name shown on the video overlay
  game: string;
  title: string;
  overlayTitle: string;
  kickUrl: string;
  thumbnail: string;
  video: { src: string; type: "mp4" | "hls"; duration: number };
  /** How far behind real time the replay runs (2 to 24 hours). */
  delayHours: number;
  /** When the recording started (ms). For the looping sample, any fixed instant. */
  recordedAt: number;
  /** Loop the recording forever (sample clip only). */
  loop: boolean;
  baseViewers: number;
  timeline: { markets: MarketEvent[]; chat: ChatEvent[] };
}

// Deterministic pseudo-random so every server instance builds the same timeline.
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const DEMO_NAMES = [
  "nova_k", "pixelpete", "lunarbyte", "zeroping", "mintyfox", "drift_ace",
  "kaito77", "sunnyclutch", "voidwalker", "bobaqueen", "flickjr", "echo_ray",
];

const CHAT_LINES = [
  "that retake was clean", "eco round incoming", "no way they hold B", "gg if they win this",
  "who's calling YES?", "op angle is crazy", "save save save", "lets gooo", "that spray tho",
  "clutch or kick", "rotate!!", "nice util", "1v3 incoming?", "this map is so fun to watch",
];

function buildValorant(duration: number): StreamConfig["timeline"] {
  const r = rng(42);
  const markets: MarketEvent[] = [];
  let round = 18;
  for (let t = 5, i = 0; t + 90 < duration; t += 40, i++) {
    round++;
    const templates = [
      `Will [Team Red] win round ${round}?`,
      `Will [Team Green] plant the Spike in round ${round}?`,
      `Will the first elimination in round ${round} happen before the clock hits [1:30]?`,
      `Will there be an ace in round ${round}?`,
    ];
    const yes = +(1.4 + r() * 1.4).toFixed(2);
    const no = +(1.4 + r() * 1.4).toFixed(2);
    const roll = r();
    markets.push({
      id: `val-${i}`,
      kind: "quick",
      question: templates[i % templates.length],
      yesMult: yes,
      noMult: no,
      openAt: t,
      closeAt: t + 55,
      resolveAt: t + 85,
      outcome: roll < 0.1 ? "VOID" : roll < 0.55 ? "YES" : "NO",
      calls: 1 + Math.floor(r() * 18),
    });
  }
  const chat: ChatEvent[] = [];
  for (let t = 2; t < duration; t += 5 + Math.floor(r() * 7)) {
    if (r() < 0.08) chat.push({ at: t, name: "valorant002", text: "Stream Change Alert", host: true });
    else chat.push({ at: t, name: DEMO_NAMES[Math.floor(r() * DEMO_NAMES.length)], text: CHAT_LINES[Math.floor(r() * CHAT_LINES.length)] });
  }
  return { markets, chat };
}

function buildNba(duration: number): StreamConfig["timeline"] {
  const r = rng(7);
  const markets: MarketEvent[] = [];
  const qs = [
    "Will Team A (Blue) reach 40 points or more in Q2?",
    "Will Team B (Red) hit 3 three-pointers in a row?",
    "Will the lead change hands before halftime?",
    "Will Team A (Blue) score 10+ points in the next 2 minutes?",
  ];
  for (let t = 10, i = 0; t + 120 < duration; t += 75, i++) {
    const roll = r();
    markets.push({
      id: `nba-${i}`,
      kind: "pool",
      question: qs[i % qs.length],
      yesMult: +(1.5 + r()).toFixed(2),
      noMult: +(1.5 + r()).toFixed(2),
      openAt: t,
      closeAt: t + 60,
      resolveAt: t + 100,
      outcome: roll < 0.08 ? "VOID" : roll < 0.5 ? "YES" : "NO",
      calls: 1 + Math.floor(r() * 12),
    });
  }
  return { markets, chat: [] };
}

const SAMPLE = { src: "/video/sample.mp4", type: "mp4" as const, duration: 360 };
// Fixed origin for the looping sample so every visitor sees the same moment.
const ORIGIN = Date.UTC(2026, 11, 1, 0, 0, 0);

export const STREAMS: StreamConfig[] = [
  {
    id: "valorant002",
    handle: "valorant002",
    displayName: "Valorant002",
    streamer: "sample_streamer",
    game: "Valorant",
    title: "Valorant",
    overlayTitle: "Ranked grind · road to Immortal",
    kickUrl: "https://kick.com/",
    thumbnail: "/img/nba-card.png",
    video: SAMPLE,
    delayHours: 2,
    recordedAt: ORIGIN,
    loop: true,
    baseViewers: 866,
    timeline: buildValorant(SAMPLE.duration),
  },
  {
    id: "nba2k",
    handle: "esports01",
    displayName: "NBA 2K",
    streamer: "esports01",
    game: "NBA 2K",
    title: "NBA 2K",
    overlayTitle: "Pro-Am night · best of 3",
    kickUrl: "https://kick.com/",
    thumbnail: "/img/nba-card.png",
    video: SAMPLE,
    delayHours: 6,
    recordedAt: ORIGIN + 97_000,
    loop: true,
    baseViewers: 711,
    timeline: buildNba(SAMPLE.duration),
  },
];

export const DEMO_TICKER_NAMES = DEMO_NAMES;

export function getStream(id: string | null | undefined): StreamConfig {
  return STREAMS.find((s) => s.id === id) ?? STREAMS[0];
}

/** Client-safe stream info (no timeline, no outcomes). */
export type PublicStream = Omit<StreamConfig, "timeline">;
export function toPublic(s: StreamConfig): PublicStream {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { timeline, ...rest } = s;
  return rest;
}
