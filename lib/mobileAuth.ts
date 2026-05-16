import crypto from "crypto";

export type MobileAccessPayload = {
  sub: string;
  email: string;
  type: "access";
  exp: number;
};

export type MobileRefreshPayload = {
  sub: string;
  type: "refresh";
  exp: number;
};

const ACCESS_TTL_MS = 15 * 60 * 1000;
const REFRESH_TTL_MS = 60 * 24 * 60 * 60 * 1000;

function getSecret(): string {
  return (
    process.env.MOBILE_AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "development-only-mobile-auth-secret-change-me"
  );
}

function signPayload(payload: Record<string, unknown>): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(body)
    .digest("base64url");
  return `${body}.${sig}`;
}

function verifySignedToken<T extends { exp: number }>(token: string): T | null {
  const i = token.lastIndexOf(".");
  if (i <= 0) return null;
  const body = token.slice(0, i);
  const sig = token.slice(i + 1);
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(body)
    .digest("base64url");
  if (sig.length !== expected.length) return null;
  try {
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
      return null;
    }
  } catch {
    return null;
  }
  try {
    const data = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8")
    ) as T;
    if (typeof data.exp !== "number" || Date.now() > data.exp) return null;
    return data;
  } catch {
    return null;
  }
}

export function createAccessToken(userId: string, email: string): string {
  const payload: MobileAccessPayload = {
    sub: userId,
    email,
    type: "access",
    exp: Date.now() + ACCESS_TTL_MS,
  };
  return signPayload(payload);
}

export function createRefreshToken(userId: string): string {
  const payload: MobileRefreshPayload = {
    sub: userId,
    type: "refresh",
    exp: Date.now() + REFRESH_TTL_MS,
  };
  return signPayload(payload);
}

export function verifyAccessToken(token: string): MobileAccessPayload | null {
  const data = verifySignedToken<MobileAccessPayload>(token);
  if (!data || data.type !== "access" || !data.sub || !data.email) return null;
  return data;
}

export function verifyRefreshToken(token: string): MobileRefreshPayload | null {
  const data = verifySignedToken<MobileRefreshPayload>(token);
  if (!data || data.type !== "refresh" || !data.sub) return null;
  return data;
}

export function getBearerToken(req: Request): string | null {
  const header = req.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) return null;
  const token = header.slice(7).trim();
  return token || null;
}
