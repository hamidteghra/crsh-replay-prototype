import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, checkPassword, createSession, passwordConfigured } from "@/lib/auth";

// Best-effort in-memory rate limit (per server instance): 8 tries per 10 minutes per IP.
const attempts = new Map<string, { n: number; reset: number }>();
const LIMIT = 8;
const WINDOW = 10 * 60 * 1000;

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const a = attempts.get(ip);
  if (a && a.reset > now && a.n >= LIMIT) {
    return NextResponse.json({ error: "Too many attempts. Try again in a few minutes." }, { status: 429 });
  }

  if (!passwordConfigured()) {
    return NextResponse.json({ error: "No password is set on the server. Add APP_PASSWORD in the hosting settings and redeploy." }, { status: 503 });
  }
  if (!process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 16) {
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json({ error: "AUTH_SECRET is missing on the server. Add it in the hosting settings and redeploy." }, { status: 503 });
    }
  }
  const body = await request.json().catch(() => ({}));
  const password = typeof body.password === "string" ? body.password : "";
  if (!(await checkPassword(password))) {
    const cur = a && a.reset > now ? a : { n: 0, reset: now + WINDOW };
    cur.n += 1;
    attempts.set(ip, cur);
    return NextResponse.json({ error: "That password is not right." }, { status: 401 });
  }
  attempts.delete(ip);
  const { value, maxAge } = await createSession();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
  return res;
}
