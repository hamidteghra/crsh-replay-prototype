// Shared-password gate. Works in both the Proxy and route handlers (Web Crypto only).
export const SESSION_COOKIE = "crsh_demo_session";
export const SESSION_DAYS = 7;

function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) {
    if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET must be set (16+ chars)");
    return "dev-only-secret-change-me-please";
  }
  return s;
}

const enc = new TextEncoder();

async function hmac(data: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret() + "|" + (process.env.APP_PASSWORD ?? "")), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  // base64url without Buffer, so this runs on edge runtimes (Netlify, Cloudflare) too
  let bin = "";
  for (const b of new Uint8Array(sig)) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

/** Changing APP_PASSWORD (it is part of the signing key) or bumping PASSWORD_VERSION signs everyone out. */
function version(): string {
  return process.env.PASSWORD_VERSION ?? "1";
}

export async function createSession(): Promise<{ value: string; maxAge: number }> {
  const maxAge = SESSION_DAYS * 24 * 60 * 60;
  const exp = Date.now() + maxAge * 1000;
  const payload = `${exp}.${version()}`;
  return { value: `${payload}.${await hmac(payload)}`, maxAge };
}

export async function verifySession(value: string | undefined): Promise<boolean> {
  if (!value) return false;
  const i = value.lastIndexOf(".");
  if (i < 0) return false;
  const payload = value.slice(0, i);
  const sig = value.slice(i + 1);
  const exp = Number(payload.split(".")[0]);
  if (!Number.isFinite(exp) || exp < Date.now()) return false;
  if (payload.slice(payload.indexOf(".") + 1) !== version()) return false;
  return safeEqual(sig, await hmac(payload));
}

export function passwordConfigured(): boolean {
  return !!process.env.APP_PASSWORD?.trim() || process.env.NODE_ENV !== "production";
}

export async function checkPassword(input: string): Promise<boolean> {
  input = input.trim();
  const expected = process.env.APP_PASSWORD?.trim();
  if (!expected) {
    if (process.env.NODE_ENV === "production") return false;
    return safeEqual(await hmac(input), await hmac("crsh-demo"));
  }
  // Compare HMACs so timing does not depend on where strings differ.
  return safeEqual(await hmac(input), await hmac(expected));
}
