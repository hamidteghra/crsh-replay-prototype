# CRSH Replay Prototype

Password-protected copy of the CRSH Market **Streams**, **Portfolio** and **Rewards** screens,
running on play coins, with streams replayed **2–24 hours after they aired**.
Built from the screenshots and the "CRSH Market Replay Prototype — Build Plan".

## Run it

```bash
npm install
cp .env.example .env.local   # set APP_PASSWORD and AUTH_SECRET
npm run build && npm start    # http://localhost:3000
```
With no `APP_PASSWORD` set, the built-in default password is `crsh-demo-2026` (it is visible in the code,
so set `APP_PASSWORD` in your host for real privacy). `AUTH_SECRET` also has a built-in fallback.

## Deploy (Vercel)
Import the folder/repo in Vercel, add `APP_PASSWORD` and `AUTH_SECRET` as environment variables, deploy.
No database is needed yet: the demo wallet lives in each visitor's browser.

## How it works
- **Password gate:** `src/proxy.ts` guards every route, including `/api/*` and the video files.
  `/api/login` checks the password and sets a signed, HttpOnly cookie for 7 days. Wrong attempts are rate-limited.
  Pages send `noindex`. Changing `APP_PASSWORD` signs everyone out.
- **Replay clock:** `src/lib/replay.ts`. On-screen moment = `now − delayHours − recordedAt`.
  Every viewer sees the same moment, like a live channel. The player re-syncs if it drifts more than 2.5s.
- **Timeline:** `src/lib/streams.ts` holds each stream's markets (open, close, resolve times and outcome) and chat.
  `/api/streams/:id/state` only sends markets the replay has reached, and **only includes an outcome once the replay passes its resolve time**,
  so results can't be read early from the network.
- **Picks:** one per market, play coins only, settled automatically at the resolve moment
  (win = amount × multiplier, loss = amount lost, void = refund). XP: +10 per pick, +25 per win, +5 per loss.
- **Demo state:** `src/lib/demo-store.tsx`, kept in `localStorage`, fully separate from real CRSH systems.
  Reset from the avatar menu.

## Placeholders to replace
| Placeholder | Where | Replace with |
|---|---|---|
| Sample video (generated test clip, 6 min, loops) | `public/video/sample.mp4`, `STREAMS[].video` | Licensed Kick recordings, ideally Cloudflare Stream HLS URLs (`type: "hls"`), with `loop: false` and the real `recordedAt` |
| Mock markets, chat, ticker names | `buildValorant`, `buildNba` in `src/lib/streams.ts` | Markets exported from CRSH for each broadcast |
| Stream names (`sample_streamer`, `esports01`) and titles | `STREAMS` | Real channels, once the streamers agree |
| Fonts (Bricolage Grotesque, Figtree) | `src/app/layout.tsx` | CRSH production fonts |
| Logo, coin, ticket, avatar, chest, claim art, NBA thumbnail | `public/img/*` | Cropped from screenshots at low resolution; swap for original assets |
| Daily Draw and Tournaments tabs | `src/components/rewards/RewardsView.tsx` | Need screenshots |
| Delays (Valorant 2h, NBA 6h) | `STREAMS[].delayHours` | Any value from 2 to 24 |

## Deliberate differences from production (honest-demo rules)
- Permanent "DEMO · REPLAY · PLAY MONEY" strip under the header.
- "LIVE" labels read "REPLAY", the player shows how long ago it aired, and "Live now" is "Replaying now".
- No Kick logo on the player: a neutral "REPLAY" badge, and the HD chip links to the original on Kick.
- Buy coins adds play coins with no payment. Redeem and the USDC wallet are off. Tickets show "No cash value".
- Chat is a read-only replay with invented names. Ticker names are invented.
- CSV export carries a "DEMO REPLAY - PLAY MONEY" header line.

## Layout note
Components are sized on the screenshots' 2000px canvas and scaled with `.ui-scale { zoom: 0.735 }`
so they match the real app at a ~1470px-wide browser window. Desktop only for now.
