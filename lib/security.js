import "server-only";
import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "eit_admin";
const HOURS = 8;

const sha = (value) => createHash("sha256").update(value).digest();
const sign = (value) =>
  createHmac("sha256", process.env.ADMIN_SESSION_SECRET).update(value).digest("hex");

export const adminConfigured = () =>
  Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_SESSION_SECRET?.length >= 32);

export const passwordMatches = (input) =>
  adminConfigured() && timingSafeEqual(sha(String(input)), sha(process.env.ADMIN_PASSWORD));

export async function startSession() {
  const expires = String(Date.now() + HOURS * 3600_000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge: HOURS * 3600,
  });
}

export async function endSession() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

export async function isAdmin() {
  if (!adminConfigured()) return false;
  const [expires, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!expires || !signature || Number(expires) < Date.now()) return false;
  return timingSafeEqual(sha(signature), sha(sign(expires)));
}

// Request limiter, kept in memory. Works for a single PM2 instance.
const hits = new Map();

export function tooManyRequests(key, limit, minutes) {
  const now = Date.now();
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.resetAt < now) hits.delete(k);
  }
  const entry = hits.get(key);
  if (!entry || entry.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + minutes * 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > limit;
}

// nginx sets X-Real-IP. The app must not be reachable except through nginx.
export const clientIp = (headers) => headers.get("x-real-ip") || "local";
