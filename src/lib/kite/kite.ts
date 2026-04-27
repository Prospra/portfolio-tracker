import crypto from "crypto";

export function getAuthHeader(accessToken: string): HeadersInit {
  return {
    "X-Kite-Version": process.env.KITE_API_VERSION!,
    Authorization: `token ${process.env.KITE_API_KEY!}:${accessToken}`,
  };
}

export function generateChecksum(requestToken: string): string {
  const raw = `${process.env.KITE_API_KEY}${requestToken}${process.env.KITE_API_SECRET}`;
  return crypto.createHash("sha256").update(raw).digest("hex");
}
