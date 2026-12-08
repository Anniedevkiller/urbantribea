import crypto from "crypto";
import QRCode from "qrcode";

function getQrSecret(): string {
  const secret = process.env.QR_SIGNING_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("QR_SIGNING_SECRET environment variable is required in production.");
    }
    return "dev-only-urban-tribe-qr-secret-key-2027";
  }
  return secret;
}

export function createSignedQrToken(
  bookingReference: string,
  eventId: string
): string {
  const payload = `${bookingReference}|${eventId}`;
  const signature = crypto
    .createHmac("sha256", getQrSecret())
    .update(payload)
    .digest("hex")
    .slice(0, 24);
  return `UT|${bookingReference}|${eventId}|${signature}`;
}

export function verifySignedQrToken(token: string): {
  valid: boolean;
  bookingReference?: string;
  eventId?: string;
} {
  const parts = token.trim().split("|");
  if (parts.length !== 4 || parts[0] !== "UT") {
    return { valid: false };
  }
  const [, bookingReference, eventId, providedSig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getQrSecret())
    .update(`${bookingReference}|${eventId}`)
    .digest("hex")
    .slice(0, 24);

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return { valid: false };
  }
  return { valid: true, bookingReference, eventId };
}

export async function generateQrDataUrl(data: string): Promise<string> {
  return QRCode.toDataURL(data, {
    width: 360,
    margin: 2,
    color: {
      dark: "#000000",
      light: "#F3EADF",
    },
    errorCorrectionLevel: "M",
  });
}

export async function generateQrBuffer(data: string): Promise<Buffer> {
  return QRCode.toBuffer(data, {
    width: 360,
    margin: 2,
    color: {
      dark: "#000000",
      light: "#FFFFFF",
    },
    errorCorrectionLevel: "M",
  });
}
