// Shared-password gate. Works in both the Proxy and route handlers (Web Crypto only).
export const SESSION_COOKIE = "crsh_demo_session";
export const SESSION_DAYS = 7;

function secret(): string {
  const s = process.env.AUTH_SECRET?.trim();
  // Built-in fallback so the prototype works with no hosting setup. Set AUTH_SECRET to override.
  return s && s.length >= 16 ? s : "crsh-replay-default-signing-secret-2026";
}

const enc = new TextEncoder();

async function hmac(data: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret() + "|" + appPassword()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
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

/** Built-in default password, used when APP_PASSWORD is not set in the hosting settings. */
export const DEFAULT_PASSWORD = "crsh-demo-2026";
function appPassword(): string {
  return process.env.APP_PASSWORD?.trim() || DEFAULT_PASSWORD;
}

export async function checkPassword(input: string): Promise<boolean> {
  input = input.trim();
  const expected = appPassword();
  // Compare HMACs so timing does not depend on where strings differ.
  return safeEqual(await hmac(input), await hmac(expected));
}
