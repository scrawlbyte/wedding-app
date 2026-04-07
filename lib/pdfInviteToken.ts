import crypto from "crypto";

export type PdfTokenPayload = {
  userId: string;
  templateId: string;
};

function getSecret(): string {
  return (
    process.env.PDF_DOWNLOAD_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "development-only-pdf-secret-change-me"
  );
}

/** Signed token for unauthenticated PDF download (short-lived). */
export function createPdfDownloadToken(
  userId: string,
  templateId: string,
  ttlMs: number = 15 * 60 * 1000
): string {
  const exp = Date.now() + ttlMs;
  const payload = Buffer.from(
    JSON.stringify({ userId, templateId, exp })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyPdfDownloadToken(
  token: string
): PdfTokenPayload | null {
  const i = token.lastIndexOf(".");
  if (i <= 0) return null;
  const payload = token.slice(0, i);
  const sig = token.slice(i + 1);
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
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
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { exp?: number; userId?: string; templateId?: string };
    if (typeof data.exp !== "number" || Date.now() > data.exp) return null;
    if (!data.userId || !data.templateId) return null;
    return { userId: String(data.userId), templateId: String(data.templateId) };
  } catch {
    return null;
  }
}
